
import React, { useState } from 'react';
import { generateAudioFromText } from '../services/geminiService';
import { PREBUILT_VOICES } from '../constants';
import TextArea from '../components/TextArea';
import Button from '../components/Button';
import Select from '../components/Select';
import LoadingSpinner from '../components/LoadingSpinner';

const AudioSummaryGenerator: React.FC = () => {
  const [textInput, setTextInput] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(PREBUILT_VOICES[0].name);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGenerateAudio = async () => {
    setLoading(true);
    setError(null);
    setAudioBlob(null);
    setAudioUrl(null);

    if (!textInput.trim()) {
      setError('Please enter some text to generate audio.');
      setLoading(false);
      return;
    }

    try {
      const blob = await generateAudioFromText(textInput, selectedVoice);
      if (blob) {
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setError(null);
      } else {
        setError('Failed to generate audio. Please check your API key and try again.');
      }
    } catch (err) {
      console.error('Error in audio generation:', err);
      setError('An unexpected error occurred during audio generation.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAudio = () => {
    if (audioBlob && audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      link.download = `MiyahMap_AudioSummary_${Date.now()}.wav`; // Force WAV download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <svg className="w-7 h-7 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6a2 2 0 00-2-2H5a2 2 0 00-2 2v13m11 0V6a2 2 0 012-2h2a2 2 0 012 2v13m-10 0h.01M17 19h.01"></path></svg>
        Generate Audio Summaries
      </h2>

      <div className="space-y-6">
        <p className="text-gray-800 text-base leading-relaxed"> {/* Increased text size and leading */}
          Convert important alerts or daily digests into spoken audio files. These can be shared via memory cards
          or played on feature phones for users with low literacy or limited digital access.
        </p>

        <TextArea
          id="textToSpeak"
          label="Text for Audio Summary"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          rows={8}
          placeholder="Enter the text you want to convert to speech. E.g., 'In Al-Amarat: Water trucks come Tuesday and Friday. Nearest working well: Al-Fateh Mosque, 15 minutes walk. Contaminated alert for River Street water.'"
          required
        />

        <Select
          id="voiceSelection"
          label="Select Voice"
          options={PREBUILT_VOICES.map(v => ({ value: v.name, label: v.label }))}
          value={selectedVoice}
          onChange={(e) => setSelectedVoice(e.target.value)}
          className="max-w-xs"
        />

        <Button
          variant="primary"
          onClick={handleGenerateAudio}
          loading={loading}
          disabled={loading || !textInput.trim()}
        >
          {loading ? 'Generating Audio...' : 'Generate Audio'}
        </Button>

        {error && (
          <div className="p-3 text-base text-red-700 bg-red-100 rounded-md border border-red-200" role="alert"> {/* Enhanced alert style */}
            {error}
          </div>
        )}

        {audioUrl && (
          <div className="bg-gray-50 p-5 rounded-md border border-gray-200 shadow-sm"> {/* Increased padding, border, shadow */}
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Generated Audio</h3> {/* Increased text size, spacing */}
            <audio controls src={audioUrl} className="w-full mb-4"></audio>
            <Button variant="secondary" onClick={handleDownloadAudio}>
              Download Audio (.wav)
            </Button>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              You can download this audio file and transfer it to memory cards for offline distribution.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioSummaryGenerator;
