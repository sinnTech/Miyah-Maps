
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// Corrected import: StackNavigationProp is NativeStackNavigationProp for native stack
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Select from '../components/Select';
import Button from '../components/Button';
import { SUPPORTED_LANGUAGES } from '../constants';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Assumes react-native-vector-icons

// Corrected type: StackNavigationProp is NativeStackNavigationProp
type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsScreenNavigationProp>();
  const [selectedLanguage, setSelectedLanguage] = useState(SUPPORTED_LANGUAGES[0].code);

  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    Alert.alert('Language Changed', `App language set to: ${SUPPORTED_LANGUAGES.find(l => l.code === value)?.name}`);
    // In a real app, this would trigger an i18n change and re-render the app with new language
  };

  const handleAdvancedLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Language Settings</Text>
        <Select
          label="Select App Language"
          options={SUPPORTED_LANGUAGES.map(lang => ({ value: lang.code, label: lang.name }))}
          selectedValue={selectedLanguage}
          onValueChange={handleLanguageChange}
        />
        <Text style={styles.noteText}>
          Changing the language here will update the app's interface (conceptual).
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Advanced Access</Text>
        <Text style={styles.noteText}>
          NGO verifiers and administrators can log in here for additional features
          like report verification and broadcast management.
        </Text>
        <Button onPress={handleAdvancedLogin} variant="secondary" style={styles.loginButton} size="lg">
            <Icon name="person" size={24} color="#374151" />
            <Text style={styles.loginButtonText}>Verifier Login</Text>
        </Button>
      </View>

      {/* Conceptual Bluetooth Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bluetooth Sync (Advanced)</Text>
        <Text style={styles.noteText}>
          Manage Bluetooth settings for mesh network data synchronization.
          (Conceptual - requires native permissions and implementation)
        </Text>
        <Button onPress={() => Alert.alert('Bluetooth Settings', 'Conceptual: Open native Bluetooth settings or app-specific BLE controls.')} variant="secondary" size="lg">
            <Icon name="bluetooth-searching" size={24} color="#374151" />
            <Text style={styles.loginButtonText}>Configure Bluetooth</Text>
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // gray-100
    padding: 25, // Increased padding
  },
  title: {
    fontSize: 28, // Larger title
    fontWeight: '800', // Bolder
    color: '#1F2937', // gray-900
    marginBottom: 25, // Increased margin
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16, // Larger radius
    padding: 20, // Increased padding
    marginBottom: 25, // Increased margin
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 5, // Accent border
    borderLeftColor: '#9CA3AF', // gray-400
  },
  sectionTitle: {
    fontSize: 20, // Larger title
    fontWeight: '700', // Bolder
    color: '#1F2937',
    marginBottom: 12, // Increased margin
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB', // Lighter border
    paddingBottom: 10, // Increased padding
  },
  noteText: {
    fontSize: 16, // Larger text
    color: '#6B7280', // gray-500
    marginBottom: 20, // Increased margin
    lineHeight: 24, // Improved line height
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10, // Increased gap
    paddingVertical: 12, // Increased padding
    marginTop: 10, // Ensure separation
  },
  loginButtonText: {
    color: '#374151',
    fontWeight: '700', // Bolder
    fontSize: 18, // Larger text
  }
});

export default SettingsScreen;
