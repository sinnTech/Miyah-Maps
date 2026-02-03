
import React from 'react';
import { View, Text, StyleSheet, Platform, ViewStyle, TextStyle } from 'react-native';
import { Picker } from '@react-native-picker/picker'; // You'd need to install this package

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  selectedValue: string;
  onValueChange: (itemValue: string, itemIndex: number) => void;
  error?: string;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  pickerStyle?: ViewStyle;
  errorTextStyle?: TextStyle;
}

const Select: React.FC<SelectProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  error,
  containerStyle,
  labelStyle,
  pickerStyle,
  errorTextStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <View style={[styles.pickerWrapper, error && styles.pickerWrapperError, pickerStyle]}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          itemStyle={Platform.OS === 'ios' ? styles.pickerItem : undefined} // Example iOS specific styling
        >
          {options.map((option) => (
            <Picker.Item key={option.value} label={option.label} value={option.value} />
          ))}
        </Picker>
      </View>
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
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#D1D5DB', // gray-300
    borderRadius: 10, // Slightly larger radius
    backgroundColor: '#FFFFFF',
    overflow: 'hidden', // Ensures border radius works for Android Picker
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    paddingVertical: Platform.OS === 'android' ? 0 : 8, // Adjust padding for Android vs iOS
  },
  pickerWrapperError: {
    borderColor: '#EF4444', // red-500
  },
  errorText: {
    fontSize: 14, // Increased font size
    color: '#EF4444', // red-600
    marginTop: 6, // Increased margin
  },
  pickerItem: { // Example iOS specific item styling (adjust as needed for better visibility)
    fontSize: 18, // Increased font size for iOS picker items
    color: '#1F2937', // Darker text for better contrast
    height: 120, // Provide enough height for items
  },
});

export default Select;
