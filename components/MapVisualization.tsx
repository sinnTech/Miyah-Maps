
import React from 'react';
import { Neighborhood, ServiceStatus } from '../types';

interface MapVisualizationProps {
  neighborhoods: Neighborhood[];
  onSelectNeighborhood: (neighborhood: Neighborhood) => void;
}

const getStatusColor = (status: ServiceStatus): string => {
  switch (status) {
    case ServiceStatus.GREEN:
      return 'bg-green-600'; // Darker green for better visibility
    case ServiceStatus.YELLOW:
      return 'bg-yellow-500';
    case ServiceStatus.RED:
      return 'bg-red-600'; // Darker red
    case ServiceStatus.GREY:
    default:
      return 'bg-gray-500'; // Darker gray
  }
};

const MapVisualization: React.FC<MapVisualizationProps> = ({ neighborhoods, onSelectNeighborhood }) => {
  // Simple grid layout for demonstration.
  // In a real app, this might use a mapping library (e.g., Leaflet, Google Maps) with GeoJSON data.
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4">
      {neighborhoods.map((neighborhood) => (
        <div
          key={neighborhood.id}
          className="relative group cursor-pointer border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200"
          onClick={() => onSelectNeighborhood(neighborhood)}
          role="button" // Added for accessibility
          aria-label={`View details for ${neighborhood.name}`} // Added for accessibility
          tabIndex={0} // Make div focusable
        >
          {/* Status indicators */}
          <div className="absolute top-3 left-3 flex flex-col space-y-1 z-10">
            <div className={`${getStatusColor(neighborhood.waterStatus)} w-5 h-5 rounded-full border-2 border-white`} title={`Water: ${neighborhood.waterStatus}`} aria-label={`Water status: ${neighborhood.waterStatus}`}></div>
            <div className={`${getStatusColor(neighborhood.powerStatus)} w-5 h-5 rounded-full border-2 border-white`} title={`Power: ${neighborhood.powerStatus}`} aria-label={`Power status: ${neighborhood.powerStatus}`}></div>
          </div>
          
          {/* Placeholder image for visual appeal */}
          <img 
            src={`https://picsum.photos/400/250?random=${neighborhood.id}`} // Slightly larger image
            alt={`Scenic view of ${neighborhood.name}`} 
            className="w-full h-36 object-cover" // Adjusted height
          />

          <div className="p-4 bg-white">
            <h3 className="text-xl font-semibold text-gray-900 truncate">{neighborhood.name}</h3>
            <p className="text-sm text-gray-600 mt-1">Last Update: {new Date(neighborhood.lastUpdated).toLocaleString()}</p>
          </div>
          
          {/* Overlay for details on hover/click */}
          <div className="absolute inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center p-4 text-white text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div>
              <p className="font-bold text-xl mb-2">{neighborhood.name}</p>
              <p className="text-base mb-1">Water: <span className="capitalize font-medium">{neighborhood.waterStatus}</span></p>
              <p className="text-base">Power: <span className="capitalize font-medium">{neighborhood.powerStatus}</span></p>
              <p className="text-sm mt-3 opacity-80">Click to expand details</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MapVisualization;
