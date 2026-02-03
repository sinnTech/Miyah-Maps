
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';

interface ButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  // Updated style prop to accept an array of ViewStyle
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle;
}

const Button: React.FC<ButtonProps> = ({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  ...props
}) => {
  const buttonStyles = [
    styles.baseButton,
    styles[`${variant}Button`],
    styles[`${size}Button`],
    (disabled || loading) && styles.disabledButton,
    style,
  ];

  const textStyles = [
    styles.baseText,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? '#374151' : '#fff'} />
      ) : (
        <Text style={textStyles}>{children}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    borderRadius: 10, // Slightly larger radius
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryButton: {
    backgroundColor: '#2563EB', // blue-600
  },
  secondaryButton: {
    backgroundColor: '#D1D5DB', // gray-300
  },
  dangerButton: {
    backgroundColor: '#DC2626', // red-600
  },
  successButton: {
    backgroundColor: '#10B981', // green-600
  },
  disabledButton: {
    opacity: 0.5,
  },
  smButton: {
    paddingVertical: 8, // Increased padding
    paddingHorizontal: 14, // Increased padding
  },
  mdButton: {
    paddingVertical: 12, // Increased padding
    paddingHorizontal: 20, // Increased padding
  },
  lgButton: {
    paddingVertical: 16, // Increased padding
    paddingHorizontal: 28, // Increased padding
  },
  baseText: {
    fontWeight: '600',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#374151', // gray-800
  },
  dangerText: {
    color: '#FFFFFF',
  },
  successText: {
    color: '#FFFFFF',
  },
  smText: {
    fontSize: 16, // Increased font size
  },
  mdText: {
    fontSize: 18, // Increased font size
  },
  lgText: {
    fontSize: 20, // Increased font size
  },
});

export default Button;
