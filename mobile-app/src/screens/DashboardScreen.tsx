
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// Corrected import: StackNavigationProp is NativeStackNavigationProp for native stack
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { fetchNeighborhoods, bluetoothService, offlineDataService } from '../services/apiService';
import { Neighborhood } from '../types';
import NeighborhoodStatusCard from '../components/NeighborhoodStatusCard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { voiceService } from '../services/voiceService';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Assumes you install react-native-vector-icons

// Corrected type: StackNavigationProp is NativeStackNavigationProp
type DashboardScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Dashboard'>;

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<DashboardScreenNavigationProp>();
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceCommandResponse, setVoiceCommandResponse] = useState<string | null>(null);
  const [isSyncingBluetooth, setIsSyncingBluetooth] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // In a real app, this would first try to load from local cache, then sync if needed
      const fetchedNeighborhoods = await fetchNeighborhoods();
      setNeighborhoods(fetchedNeighborhoods);
      await offlineDataService.saveDataLocally('neighborhoods', fetchedNeighborhoods); // Conceptual save
    } catch (err) {
      console.error('Failed to fetch neighborhoods:', err);
      setError('Failed to load data. Check network or try Bluetooth sync.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial data load or load from local storage
    offlineDataService.loadDataLocally('neighborhoods').then(cachedData => {
      if (cachedData) {
        setNeighborhoods(cachedData);
        setLoading(false);
      }
      fetchData(); // Always try to fetch fresh data
    });
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData().then(() => setRefreshing(false));
  }, [fetchData]);

  const handleNeighborhoodPress = (neighborhood: Neighborhood) => {
    Alert.alert(
      neighborhood.name,
      `Water Status: ${neighborhood.details.water}\nPower Status: ${neighborhood.details.power}\nLast Updated: ${new Date(neighborhood.lastUpdated).toLocaleDateString()}`,
      [{ text: 'OK' }]
    );
  };

  const handleReportPress = (neighborhoodId?: string) => {
    navigation.navigate('Report', { neighborhoodId });
  };

  const handleBluetoothSync = async () => {
    setIsSyncingBluetooth(true);
    setVoiceCommandResponse("Initiating Bluetooth sync...");
    try {
      await bluetoothService.startMeshSync();
      // Explicitly type `updates` as Neighborhood[]
      const updates: Neighborhood[] = await bluetoothService.receiveUpdates();
      if (updates && updates.length > 0) {
        // Merge updates into current neighborhoods
        setNeighborhoods(prev => {
          const updatedMap = new Map(prev.map(n => [n.id, n]));
          updates.forEach(update => updatedMap.set(update.id, { ...updatedMap.get(update.id), ...update }));
          return Array.from(updatedMap.values());
        });
        await offlineDataService.saveDataLocally('neighborhoods', neighborhoods);
        setVoiceCommandResponse("Bluetooth sync complete. Data updated.");
        Alert.alert("Sync Complete", `Successfully synced ${updates.length} updates via Bluetooth.`);
      } else {
        setVoiceCommandResponse("Bluetooth sync complete. No new updates found.");
        Alert.alert("Sync Complete", "No new updates found via Bluetooth.");
      }
    } catch (err) {
      console.error("Bluetooth sync error:", err);
      setVoiceCommandResponse("Bluetooth sync failed. Try again.");
      Alert.alert("Sync Failed", "Could not complete Bluetooth synchronization.");
    } finally {
      setIsSyncingBluetooth(false);
    }
  };

  const toggleVoiceListening = async () => {
    if (isVoiceListening) {
      voiceService.stopListening();
      setIsVoiceListening(false);
      setVoiceCommandResponse(null);
    } else {
      setIsVoiceListening(true);
      setVoiceCommandResponse("Listening for commands (e.g., 'Report water issue')...");
      try {
        await voiceService.startListening((command) => {
          setVoiceCommandResponse(`Recognized: "${command}"`);
          handleVoiceCommand(command);
          setIsVoiceListening(false); // Stop listening after command
        });
      } catch (err) {
        console.error("Voice listening error:", err);
        setVoiceCommandResponse("Voice recognition failed. Try again.");
        setIsVoiceListening(false);
      }
    }
  };

  const handleVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase();

    // Basic command processing (conceptual)
    if (lowerCommand.includes("report issue") || lowerCommand.includes("report problem")) {
      const parts = lowerCommand.split("report issue");
      let neighborhoodName = parts[1] ? parts[1].trim() : '';

      // Try to find a matching neighborhood
      const targetNeighborhood = neighborhoods.find(n => neighborhoodName.includes(n.name.toLowerCase()));

      if (targetNeighborhood) {
        voiceService.speak(`Navigating to report screen for ${targetNeighborhood.name}. What is the issue?`);
        navigation.navigate('Report', { neighborhoodId: targetNeighborhood.id });
      } else {
        voiceService.speak("Please specify a neighborhood, like 'Report water issue Al-Amarat'.");
      }
    } else if (lowerCommand.includes("water status") || lowerCommand.includes("power status")) {
        const targetNeighborhood = neighborhoods.find(n => lowerCommand.includes(n.name.toLowerCase()));
        if (targetNeighborhood) {
            const statusType = lowerCommand.includes("water") ? "Water" : "Power";
            const details = lowerCommand.includes("water") ? targetNeighborhood.details.water : targetNeighborhood.details.power;
            voiceService.speak(`${targetNeighborhood.name} ${statusType} status: ${details}`);
        } else {
            voiceService.speak("Please specify a neighborhood for status.");
        }
    } else {
      voiceService.speak("Command not understood. Try 'Report issue' or 'Water status'.");
    }
  };


  if (loading && neighborhoods.length === 0) {
    return <LoadingSpinner message="Loading essential data..." />;
  }

  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        <Button
          onPress={handleBluetoothSync}
          loading={isSyncingBluetooth}
          disabled={isSyncingBluetooth}
          style={styles.actionButton} // actionButton itself is not an array, but actionButton combines with voiceButton/listeningButton which are also ViewStyles
        >
          <Icon name="bluetooth" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Bluetooth Sync</Text>
        </Button>
        <Button
          onPress={toggleVoiceListening}
          loading={isVoiceListening}
          disabled={isVoiceListening}
          // The `style` prop of Button component can now accept an array of ViewStyle
          style={[styles.actionButton, isVoiceListening ? styles.listeningButton : styles.voiceButton]}
        >
          <Icon name={isVoiceListening ? "mic-off" : "mic"} size={24} color="#fff" />
          <Text style={styles.actionButtonText}>{isVoiceListening ? 'Stop Voice' : 'Voice UI'}</Text>
        </Button>
      </View>

      {voiceCommandResponse && (
        <View style={styles.voiceResponseBox}>
          <Text style={styles.voiceResponseText}>{voiceCommandResponse}</Text>
        </View>
      )}

      {/* Neighborhood List */}
      <ScrollView
        contentContainerStyle={styles.scrollViewContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563EB']} />
        }
      >
        <Text style={styles.sectionTitle}>Neighborhood Status</Text>
        {neighborhoods.length === 0 ? (
          <Text style={styles.noDataText}>No neighborhood data available. Pull down to refresh or try Bluetooth sync.</Text>
        ) : (
          neighborhoods.map((neighborhood) => (
            <NeighborhoodStatusCard
              key={neighborhood.id}
              neighborhood={neighborhood}
              onPress={handleNeighborhoodPress}
            />
          ))
        )}
      </ScrollView>

      {/* Floating Action Buttons */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => handleReportPress()}
        accessibilityLabel="Report a new issue"
      >
        <Icon name="add-alert" size={28} color="#FFFFFF" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.fab, styles.fabSettings]}
        onPress={() => navigation.navigate('Settings')}
        accessibilityLabel="App Settings"
      >
        <Icon name="settings" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // gray-100
  },
  scrollViewContent: {
    paddingBottom: 120, // Make more space for FABs
  },
  sectionTitle: {
    fontSize: 26, // Larger title
    fontWeight: '800', // Bolder
    color: '#1F2937', // gray-900
    marginHorizontal: 20, // Increased margin
    marginTop: 25, // Increased margin
    marginBottom: 15, // Increased margin
  },
  noDataText: {
    textAlign: 'center',
    marginTop: 30, // Increased margin
    fontSize: 18, // Larger text
    color: '#6B7280',
    paddingHorizontal: 20,
  },
  fab: {
    position: 'absolute',
    width: 60, // Larger FAB
    height: 60, // Larger FAB
    alignItems: 'center',
    justifyContent: 'center',
    right: 25, // Increased right margin
    bottom: 25, // Increased bottom margin
    backgroundColor: '#2563EB', // blue-600
    borderRadius: 30, // Keep round
    elevation: 8, // Stronger Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  fabSettings: {
    bottom: 100, // Position above the main FAB
    backgroundColor: '#4B5563', // gray-700
  },
  errorBox: {
    backgroundColor: '#FEE2E2', // red-100
    borderColor: '#EF4444', // red-500
    borderWidth: 2, // Thicker border
    borderRadius: 10, // Larger radius
    padding: 15, // Increased padding
    margin: 20, // Increased margin
  },
  errorText: {
    color: '#EF4444', // red-600
    fontSize: 16, // Larger text
    fontWeight: '600', // Bolder text
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 15, // Increased padding
    paddingVertical: 15, // Increased padding
    backgroundColor: '#E5E7EB', // gray-200
    borderBottomWidth: 1,
    borderBottomColor: '#D1D5DB',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Increased gap
    paddingVertical: 12, // Increased padding
    borderRadius: 10, // Larger radius
    marginHorizontal: 8, // Increased margin
    backgroundColor: '#2563EB', // blue-600
    elevation: 2, // Subtle shadow
  },
  voiceButton: {
    backgroundColor: '#6B7280', // gray-500
  },
  listeningButton: {
    backgroundColor: '#DC2626', // red-600 when listening
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '700', // Bolder text
    fontSize: 16, // Larger text
  },
  voiceResponseBox: {
    backgroundColor: '#DBEAFE', // blue-100
    borderRadius: 10, // Larger radius
    padding: 15, // Increased padding
    marginHorizontal: 20, // Increased margin
    marginBottom: 15, // Increased margin
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#93C5FD', // blue-300
  },
  voiceResponseText: {
    color: '#1E40AF', // blue-800
    fontSize: 16, // Larger text
    fontWeight: '600', // Bolder text
    textAlign: 'center',
  },
});

export default DashboardScreen;
