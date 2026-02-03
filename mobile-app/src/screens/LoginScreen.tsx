
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// Corrected import: StackNavigationProp is NativeStackNavigationProp for native stack
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Input from '../components/Input';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

// Corrected type: StackNavigationProp is NativeStackNavigationProp
type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    // Simulate API call for login
    if (username === 'sarah' && password === 'ngo123') {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network
      Alert.alert('Login Successful', 'Welcome, Sarah!');
      // In a real app, this would store authentication tokens and navigate to a verifier-specific dashboard
      navigation.goBack(); // For now, just go back to dashboard
    } else {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network
      setError('Invalid username or password.');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verifier Login</Text>
      <Text style={styles.subtitle}>
        Authorized personnel, please log in to access verification and advanced tools.
      </Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Input
        label="Username"
        placeholder="Enter your username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        keyboardType="email-address"
        textContentType="username"
      />
      <Input
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="password"
      />

      <Button
        onPress={handleLogin}
        loading={loading}
        disabled={loading || !username || !password}
        style={styles.loginButton}
        size="lg" // Larger button
      >
        {loading ? <LoadingSpinner size="small" color="#fff" /> : 'Log In'}
      </Button>

      <Button
        onPress={() => navigation.goBack()}
        variant="secondary"
        style={styles.backButton}
        size="lg" // Larger button
      >
        Go Back
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // gray-100
    padding: 25, // Increased padding
    justifyContent: 'center',
  },
  title: {
    fontSize: 34, // Significantly larger title
    fontWeight: '800', // Bolder
    color: '#1F2937', // gray-900
    textAlign: 'center',
    marginBottom: 15, // Increased margin
  },
  subtitle: {
    fontSize: 18, // Larger text
    color: '#4B5563', // gray-700
    textAlign: 'center',
    marginBottom: 40, // Increased margin
    lineHeight: 26, // Improved line height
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
    textAlign: 'center',
  },
  loginButton: {
    marginTop: 25, // Increased margin
  },
  backButton: {
    marginTop: 15, // Increased margin
  },
});

export default LoginScreen;
