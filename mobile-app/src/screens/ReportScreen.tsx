
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform, Image } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
// Corrected import: StackNavigationProp is NativeStackNavigationProp for native stack
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { fetchNeighborhoods, submitReport } from '../services/apiService';
import { Neighborhood, ReportType } from '../types';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { voiceService } from '../services/voiceService';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Assumes react-native-vector-icons

// Corrected type: StackNavigationProp is NativeStackNavigationProp
type ReportScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Report'>;
type ReportScreenRouteProp = RouteProp<RootStackParamList, 'Report'>;

const ReportScreen: React.FC = () => {
  const navigation = useNavigation<ReportScreenNavigationProp>();
  const route = useRoute<ReportScreenRouteProp>();
  const initialNeighborhoodId = route.params?.neighborhoodId;

  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<string>(initialNeighborhoodId || '');
  const [reportType, setReportType] = useState<ReportType | ''>('');
  const [description, setDescription] = useState('');
  const [mediaUri, setMediaUri] = useState<string | null>(null); // For local media file URI

  const [loadingInitialData, setLoadingInitialData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceInputProgress, setVoiceInputProgress] = useState<string | null>(null);

  const loadNeighborhoods = useCallback(async () => {
    setLoadingInitialData(true);
    setError(null);
    try {
      const fetchedNeighborhoods = await fetchNeighborhoods();
      setNeighborhoods(fetchedNeighborhoods);
      if (fetchedNeighborhoods.length > 0 && !selectedNeighborhoodId) {
        setSelectedNeighborhoodId(fetchedNeighborhoods[0].id); // Pre-select first if none provided
      }
    } catch (err) {
      console.error('Failed to fetch neighborhoods:', err);
      setError('Failed to load neighborhoods. Please try again later.');
    } finally {
      setLoadingInitialData(false);
    }
  }, [selectedNeighborhoodId]);

  useEffect(() => {
    loadNeighborhoods();
  }, [loadNeighborhoods]);

  const handleMediaCapture = () => {
    Alert.alert(
      "Capture Media (Conceptual)",
      "This would open camera/microphone to capture photo/audio.\n\nFor now, we'll simulate a media capture.",
      [
        {
          text: "Simulate Photo",
          onPress: () => {
            setMediaUri(`https://picsum.photos/200/200?random=${Date.now()}`);
            Alert.alert("Photo Captured", "Simulated photo attached.");
          }
        },
        {
          text: "Simulate Audio",
          onPress: () => {
            // In a real app, this would record audio and save to a local URI
            setMediaUri(`file://path/to/recorded_audio_${Date.now()}.m4a`);
            Alert.alert("Audio Recorded", "Simulated voice note attached.");
          }
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  const handleVoiceInputForDescription = async () => {
    if (isVoiceRecording) {
      voiceService.stopListening();
      setIsVoiceRecording(false);
      setVoiceInputProgress(null);
    } else {
      setIsVoiceRecording(true);
      setVoiceInputProgress("Listening for description...");
      try {
        await voiceService.startListening((recognizedText) => {
          setDescription(prev => prev ? `${prev} ${recognizedText}` : recognizedText);
          setVoiceInputProgress(null);
          setIsVoiceRecording(false);
          Alert.alert("Voice Input", "Description updated with voice input.");
        });
      } catch (err) {
        console.error("Voice input error:", err);
        setVoiceInputProgress("Voice input failed. Try again.");
        setIsVoiceRecording(false);
      }
    }
  };


  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    if (!selectedNeighborhoodId || !reportType || !description.trim()) {
      setError('Please fill in all required fields: Neighborhood, Report Type, and Description.');
      setSubmitting(false);
      return;
    }

    try {
      await submitReport({
        neighborhoodId: selectedNeighborhoodId,
        type: reportType as ReportType,
        description: description.trim(),
        mediaUri: mediaUri || undefined,
      });
      setSuccess('Report submitted! It will be queued for upload.');
      Alert.alert('Success', 'Your report has been submitted and will sync when network/Bluetooth is available.');
      // Clear form
      // setSelectedNeighborhoodId(''); // Keep selected neighborhood or reset?
      setReportType('');
      setDescription('');
      setMediaUri(null);
    } catch (err) {
      console.error('Error submitting report:', err);
      setError('Failed to submit report. Please try again.');
      Alert.alert('Error', 'Failed to submit report. It might be saved locally for later.');
    } finally {
      setSubmitting(false);
    }
  };

  const neighborhoodOptions = neighborhoods.map(n => ({ value: n.id, label: n.name }));
  const reportTypeOptions = Object.values(ReportType).map(t => ({
    value: t,
    label: t.replace(/_/g, ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }));

  if (loadingInitialData) {
    return <LoadingSpinner message="Loading neighborhoods..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Report an Issue</Text>
      <Text style={styles.descriptionText}>
        Submit a new report about water or power status in your area. Your information helps
        alert NGO workers to critical needs.
      </Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {success && (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{success}</Text>
        </View>
      )}

      <Select
        label="Affected Neighborhood"
        options={neighborhoodOptions}
        selectedValue={selectedNeighborhoodId}
        onValueChange={(value) => setSelectedNeighborhoodId(value)}
        error={error && !selectedNeighborhoodId ? 'Please select a neighborhood.' : undefined}
      />

      <Select
        label="Report Type"
        options={reportTypeOptions}
        selectedValue={reportType}
        onValueChange={(value) => setReportType(value as ReportType)}
        error={error && !reportType ? 'Please select a report type.' : undefined}
      />

      <View style={styles.descriptionInputContainer}>
        <Input
          label="Detailed Description"
          placeholder="Describe the problem, when it started, etc."
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
          inputStyle={styles.textArea}
          error={error && !description.trim() ? 'Description cannot be empty.' : undefined}
        />
        <Button
            onPress={handleVoiceInputForDescription}
            style={isVoiceRecording ? styles.voiceRecordActiveButton : styles.voiceRecordButton}
            loading={isVoiceRecording}
            disabled={isVoiceRecording}
        >
            <Icon name={isVoiceRecording ? "mic-off" : "mic"} size={24} color="#FFFFFF" />
            <Text style={styles.voiceRecordButtonText}>{isVoiceRecording ? 'Stop Recording' : 'Voice Input'}</Text>
        </Button>
      </View>
      {isVoiceRecording && voiceInputProgress && (
        <Text style={styles.voiceProgressText}>{voiceInputProgress}</Text>
      )}


      <View style={styles.mediaContainer}>
        <Text style={styles.mediaLabel}>Media (Photo/Voice Note - Optional)</Text>
        {mediaUri && (
          <View style={styles.mediaPreview}>
            {mediaUri.startsWith('http') || mediaUri.startsWith('data:') ? ( // Simple check for image URL
                <Image source={{ uri: mediaUri }} style={styles.previewImage} />
            ) : (
                <View style={styles.previewAudio}>
                    <Icon name="audiotrack" size={36} color="#374151" />
                    <Text style={styles.previewAudioText}>Voice Note Attached</Text>
                </View>
            )}
            <Button variant="danger" size="md" onPress={() => setMediaUri(null)} style={styles.removeMediaButton}>
                Remove
            </Button>
          </View>
        )}
        {!mediaUri && (
          <Button variant="secondary" onPress={handleMediaCapture} style={styles.captureMediaButton}>
            <Icon name="camera-alt" size={24} color="#374151" />
            <Text style={styles.captureMediaButtonText}>Capture Photo/Audio</Text>
          </Button>
        )}
      </View>

      <Button
        onPress={handleSubmit}
        loading={submitting}
        disabled={submitting || loadingInitialData || !selectedNeighborhoodId || !reportType || !description.trim()}
        style={styles.submitButton}
      >
        {submitting ? 'Submitting...' : 'Submit Report'}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // gray-100
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28, // Larger title
    fontWeight: '800', // Bolder
    color: '#1F2937', // gray-900
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 16, // Larger text
    color: '#4B5563', // gray-700
    marginBottom: 20,
    lineHeight: 24, // Improved line height
  },
  textArea: {
    height: 150, // Taller text area
    textAlignVertical: 'top', // For Android
  },
  mediaContainer: {
    marginBottom: 25, // Increased margin
  },
  mediaLabel: {
    fontSize: 16, // Larger text
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10, // Increased margin
  },
  captureMediaButton: {
    backgroundColor: '#E5E7EB', // gray-200
    paddingVertical: 15, // Increased padding
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Increased gap
  },
  captureMediaButtonText: {
    color: '#374151', // gray-700
    fontWeight: '700', // Bolder
    fontSize: 18, // Larger text
  },
  mediaPreview: {
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: 15, // Increased margin
    borderWidth: 2, // Thicker border
    borderColor: '#D1D5DB',
    borderRadius: 12, // Larger radius
    padding: 15, // Increased padding
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewImage: {
    width: 120, // Larger preview
    height: 120, // Larger preview
    borderRadius: 10, // Larger radius
    resizeMode: 'cover',
    marginBottom: 15, // Increased margin
  },
  previewAudio: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 120, // Larger preview
    height: 120, // Larger preview
    borderRadius: 10, // Larger radius
    backgroundColor: '#E5E7EB', // gray-200
    marginBottom: 15, // Increased margin
  },
  previewAudioText: {
    fontSize: 14, // Larger text
    color: '#4B5563',
    marginTop: 8, // Increased margin
  },
  removeMediaButton: {
    marginTop: 10,
  },
  submitButton: {
    marginTop: 30, // Increased margin
  },
  errorBox: {
    backgroundColor: '#FEE2E2', // red-100
    borderColor: '#EF4444', // red-500
    borderWidth: 2, // Thicker border
    borderRadius: 10, // Larger radius
    padding: 15, // Increased padding
    marginBottom: 20, // Increased margin
  },
  errorText: {
    color: '#EF4444', // red-600
    fontSize: 16, // Larger text
    fontWeight: '600',
  },
  successBox: {
    backgroundColor: '#D1FAE5', // green-100
    borderColor: '#10B981', // green-500
    borderWidth: 2, // Thicker border
    borderRadius: 10, // Larger radius
    padding: 15, // Increased padding
    marginBottom: 20, // Increased margin
  },
  successText: {
    color: '#047857', // green-700
    fontSize: 16, // Larger text
    fontWeight: '600',
  },
  descriptionInputContainer: {
    flexDirection: 'column',
    marginBottom: 20, // Increased margin
  },
  voiceRecordButton: {
    backgroundColor: '#6B7280', // gray-500
    marginTop: 10, // Increased margin
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Increased gap
    paddingVertical: 12,
  },
  voiceRecordActiveButton: {
    backgroundColor: '#DC2626', // red-600 when recording
    marginTop: 10, // Increased margin
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Increased gap
    paddingVertical: 12,
  },
  voiceRecordButtonText: {
    color: '#FFFFFF',
    fontWeight: '700', // Bolder
    fontSize: 18, // Larger text
  },
  voiceProgressText: {
    fontSize: 14, // Larger text
    color: '#2563EB', // blue-600
    textAlign: 'center',
    marginTop: -8, // Adjust to fit below button
    marginBottom: 18, // Increased margin
    fontWeight: '500',
  }
});

export default ReportScreen;
