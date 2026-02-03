
import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, ViewStyle, TextStyle } from 'react-native';

interface CustomInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorTextStyle?: TextStyle;
}

type InputProps = TextInputProps & CustomInputProps;

const Input: React.FC<InputProps> = ({ label, error, containerStyle, inputStyle, labelStyle, errorTextStyle, ...props }) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, inputStyle]}
        placeholderTextColor="#6B7280" // gray-500
        {...props}
      />
      {error && <Text style={[styles.errorText, errorTextStyle]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20, // Increased margin
  },
  label: {
    fontSize: 16, // Increased font size
    fontWeight: '600', // Bolder label
    color: '#374151', // gray-700
    marginBottom: 8, // Increased margin
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB', // gray-300
    borderRadius: 10, // Slightly larger radius
    paddingVertical: 12, // Increased padding
    paddingHorizontal: 16, // Increased padding
    fontSize: 18, // Increased font size
    color: '#1F2937', // gray-900
    backgroundColor: '#FFFFFF',
    shadowColor: '#000', // Basic shadow for Android
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1, // For Android shadow
  },
  inputError: {
    borderColor: '#EF4444', // red-500
  },
  errorText: {
    fontSize: 14, // Increased font size
    color: '#EF4444', // red-600
    marginTop: 6, // Increased margin
  },
});

export default Input;
