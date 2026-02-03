
import { GoogleGenAI, Modality } from "@google/genai";
import { GEMINI_TTS_MODEL, GEMINI_MAPS_MODEL } from '../constants';
import { LatLng, GoogleMapsGroundingChunk } from '../types';

// Utility functions for audio encoding/decoding as per Gemini Live API guidelines
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Generates an audio buffer from text using Gemini TTS.
 * @param text The text to convert to speech.
 * @param voiceName The name of the prebuilt voice to use (e.g., 'Kore', 'Zephyr').
 * @returns A Blob containing the audio data, or null if generation fails.
 */
export const generateAudioFromText = async (text: string, voiceName: string = 'Kore'): Promise<Blob | null> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is not set. Cannot use Gemini API.");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: GEMINI_TTS_MODEL,
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (base64Audio) {
      const decodedBytes = decode(base64Audio);
      const audioContext = new AudioContext({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);

      const wavBuffer = await createWavBlob(audioBuffer, audioContext);
      return wavBuffer;
    }
    return null;
  } catch (error) {
    console.error("Error generating audio from Gemini:", error);
    return null;
  }
};

/**
 * Creates a WAV Blob from an AudioBuffer.
 * This is simplified for single channel, 16-bit PCM.
 */
async function createWavBlob(audioBuffer: AudioBuffer, audioContext: AudioContext): Promise<Blob> {
  const numOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const buffer = audioBuffer.getChannelData(0); // Assuming mono for simplicity from TTS output

  const interleaved = new Int16Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
      interleaved[i] = Math.min(1, Math.max(-1, buffer[i])) * 0x7FFF; // Convert to 16-bit PCM
  }

  const dataView = new DataView(new ArrayBuffer(44 + interleaved.length * 2));
  let offset = 0;

  function writeString(view: DataView, offset: number, string: string) {
      for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i));
      }
  }

  function writeUint16(view: DataView, offset: number, value: number) {
      view.setUint16(offset, value, true);
  }

  function writeUint32(view: DataView, offset: number, value: number) {
      view.setUint32(offset, value, true);
  }

  /* RIFF identifier */
  writeString(dataView, offset, 'RIFF'); offset += 4;
  /* file length */
  writeUint32(dataView, offset, 36 + interleaved.length * 2); offset += 4;
  /* RIFF type */
  writeString(dataView, offset, 'WAVE'); offset += 4;
  /* format chunk identifier */
  writeString(dataView, offset, 'fmt '); offset += 4;
  /* format chunk length */
  writeUint32(dataView, offset, 16); offset += 4;
  /* sample format (raw) */
  writeUint16(dataView, offset, 1); offset += 2;
  /* channel count */
  writeUint16(dataView, offset, numOfChannels); offset += 2;
  /* sample rate */
  writeUint32(dataView, offset, sampleRate); offset += 4;
  /* byte rate (sample rate * block align) */
  writeUint32(dataView, offset, sampleRate * numOfChannels * 2); offset += 4;
  /* block align (channel count * bytes per sample) */
  writeUint16(dataView, offset, numOfChannels * 2); offset += 2;
  /* bits per sample */
  writeUint16(dataView, offset, 16); offset += 2;
  /* data chunk identifier */
  writeString(dataView, offset, 'data'); offset += 4;
  /* data chunk length */
  writeUint32(dataView, offset, interleaved.length * 2); offset += 4;

  // Write the actual audio data
  for (let i = 0; i < interleaved.length; i++) {
      dataView.setInt16(offset + i * 2, interleaved[i], true);
  }

  return new Blob([dataView], { type: 'audio/wav' });
}

/**
 * Gets the user's current geographical location.
 * @returns A Promise that resolves with LatLng or null if location cannot be obtained.
 */
export const getUserLocation = (): Promise<LatLng | null> => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn("Geolocation is not supported by this browser.");
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Geolocation error:", error.message);
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 }
    );
  });
};

/**
 * Fetches Maps grounding information from Gemini for a given query and optional user location.
 * @param query The query string for Maps grounding (e.g., "water and power places in Al-Amarat").
 * @param userLatLng Optional user's current latitude and longitude for better grounding.
 * @returns A Promise that resolves with an array of GoogleMapsGroundingChunk or null if fetching fails.
 */
export const getMapsGroundingInfo = async (query: string, userLatLng?: LatLng): Promise<GoogleMapsGroundingChunk[] | null> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is not set. Cannot use Gemini API for Maps grounding.");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (userLatLng) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: userLatLng,
        },
      };
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MAPS_MODEL,
      contents: query,
      config: config,
    });

    // Extract grounding chunks and filter for maps data
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GoogleMapsGroundingChunk[] || null;
    return groundingChunks?.filter(chunk => chunk.maps) || null;

  } catch (error) {
    console.error("Error fetching Maps grounding info from Gemini:", error);
    return null;
  }
};