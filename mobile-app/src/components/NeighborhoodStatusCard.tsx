
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Neighborhood, ServiceStatus } from '../types';

interface NeighborhoodStatusCardProps {
  neighborhood: Neighborhood;
  onPress: (neighborhood: Neighborhood) => void;
}

const getStatusColor = (status: ServiceStatus): string => {
  switch (status) {
    case ServiceStatus.GREEN:
      return '#059669'; // Darker green
    case ServiceStatus.YELLOW:
      return '#D97706'; // Darker yellow
    case ServiceStatus.RED:
      return '#DC2626'; // Darker red
    case ServiceStatus.GREY:
    default:
      return '#6B7280'; // Darker gray
  }
};

const NeighborhoodStatusCard: React.FC<NeighborhoodStatusCardProps> = ({ neighborhood, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(neighborhood)}
      activeOpacity={0.7}
      accessibilityRole="button" // Added for accessibility
      accessibilityLabel={`View details for ${neighborhood.name}`} // Added for accessibility
    >
      <View style={styles.statusIndicators}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(neighborhood.waterStatus) }]} accessibilityLabel={`Water status: ${neighborhood.waterStatus}`} />
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(neighborhood.powerStatus) }]} accessibilityLabel={`Power status: ${neighborhood.powerStatus}`} />
      </View>
      <Text style={styles.neighborhoodName}>{neighborhood.name}</Text>
      <Text style={styles.lastUpdated}>
        Last Update: {new Date(neighborhood.lastUpdated).toLocaleDateString()}
      </Text>
      {/* Short details for quick glance */}
      <Text style={styles.detailText} numberOfLines={1}>Water: {neighborhood.details.water}</Text>
      <Text style={styles.detailText} numberOfLines={1}>Power: {neighborhood.details.power}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16, // Larger radius
    padding: 20, // Increased padding
    marginVertical: 10, // Increased margin
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 }, // Larger shadow
    shadowOpacity: 0.15, // Increased shadow
    shadowRadius: 5, // Increased shadow
    elevation: 4, // Android shadow
    flexDirection: 'column',
    borderLeftWidth: 6, // Emphasize card
    borderLeftColor: '#2563EB', // Blue accent
  },
  statusIndicators: {
    flexDirection: 'row',
    position: 'absolute',
    top: 15, // Adjusted position
    right: 15, // Adjusted position
    gap: 8, // Increased gap
  },
  statusDot: {
    width: 16, // Larger dot
    height: 16, // Larger dot
    borderRadius: 8, // Keep round
    borderWidth: 2, // Thicker border
    borderColor: '#FFFFFF',
  },
  neighborhoodName: {
    fontSize: 22, // Significantly increased font size
    fontWeight: '800', // Bolder
    color: '#1F2937', // gray-900
    marginBottom: 8, // Increased margin
  },
  lastUpdated: {
    fontSize: 14, // Increased font size
    color: '#6B7280', // gray-500
    marginBottom: 12, // Increased margin
  },
  detailText: {
    fontSize: 16, // Increased font size
    color: '#374151', // gray-700
    marginTop: 6, // Increased margin
  },
});

export default NeighborhoodStatusCard;
