
import React, { useEffect, useState, useCallback } from 'react';
import { fetchDashboardSummary } from '../services/apiService';
import { Neighborhood, ServiceStatus, LatLng, GoogleMapsGroundingChunk } from '../types';
import MapVisualization from '../components/MapVisualization';
import LoadingSpinner from '../components/LoadingSpinner';
import { getMapsGroundingInfo, getUserLocation } from '../services/geminiService'; // New imports

const DashboardPage: React.FC = () => {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | null>(null);
  const [error, setError] = useState<string | null>(null);

  // State for Maps Grounding
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [mapsGroundingData, setMapsGroundingData] = useState<GoogleMapsGroundingChunk[] | null>(null);
  const [loadingMapsGrounding, setLoadingMapsGrounding] = useState(false);
  const [mapsGroundingError, setMapsGroundingError] = useState<string | null>(null);
  const [geolocationError, setGeolocationError] = useState<string | null>(null); // New state for geolocation errors


  // Fetch initial dashboard data
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = await fetchDashboardSummary();
      setNeighborhoods(summary.neighborhoods);
      setAlerts(summary.alerts);
    } catch (err) {
      console.error('Failed to fetch dashboard summary:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Fetch user location on mount
  useEffect(() => {
    getUserLocation().then(loc => {
      setUserLocation(loc);
      if (!loc) {
        setGeolocationError("Could not get your location. Map results might be less precise.");
      } else {
        setGeolocationError(null);
      }
    });
  }, []);

  // Fetch Maps Grounding info when a neighborhood is selected or user location changes
  useEffect(() => {
    if (selectedNeighborhood) {
      const fetchGrounding = async () => {
        setLoadingMapsGrounding(true);
        setMapsGroundingError(null);
        setMapsGroundingData(null);
        try {
          const query = `What are important water and power related places in ${selectedNeighborhood.name}? Include local wells, power stations, repair shops, or distribution points.`;
          const data = await getMapsGroundingInfo(query, userLocation || undefined);
          setMapsGroundingData(data);
        } catch (err) {
          console.error("Failed to fetch maps grounding:", err);
          setMapsGroundingError("Failed to load maps grounding information.");
        } finally {
          setLoadingMapsGrounding(false);
        }
      };
      fetchGrounding();
    } else {
      // Clear previous maps data if no neighborhood is selected
      setMapsGroundingData(null);
      setMapsGroundingError(null);
      setLoadingMapsGrounding(false);
    }
  }, [selectedNeighborhood, userLocation]); // Re-run if selectedNeighborhood or userLocation changes


  const getStatusBadgeClass = (status: ServiceStatus) => {
    switch (status) {
      case ServiceStatus.GREEN: return 'bg-green-100 text-green-800';
      case ServiceStatus.YELLOW: return 'bg-yellow-100 text-yellow-800';
      case ServiceStatus.RED: return 'bg-red-100 text-red-800';
      case ServiceStatus.GREY: return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard data..." />;
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Alerts & Summary */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-7 h-7 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            System Alerts
          </h2>
          {alerts.length > 0 ? (
            <ul className="list-disc pl-5 space-y-3 text-lg text-gray-700"> {/* Increased text size and spacing */}
              {alerts.map((alert, index) => (
                <li key={index} className="text-red-700 font-semibold">{alert}</li> {/* Stronger emphasis */}
              ))}
            </ul>
          ) : (
            <p className="text-green-600 text-lg font-medium">No critical alerts at this time. All systems nominal.</p>
          )}
        </div>

        {/* Neighborhood Status Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-7 h-7 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
            Neighborhood Overview
          </h2>
          <div className="flex flex-col space-y-3"> {/* Increased spacing */}
            {neighborhoods.map((n) => (
              <div key={n.id} className="flex justify-between items-center bg-gray-50 p-4 rounded-md border border-gray-100"> {/* Increased padding, added border */}
                <span className="font-medium text-lg text-gray-900">{n.name}</span> {/* Increased text size */}
                <div className="flex space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(n.waterStatus)}`}> {/* Increased padding/text size */}
                    Water: {n.waterStatus}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(n.powerStatus)}`}> {/* Increased padding/text size */}
                    Power: {n.powerStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Map Visualization */}
      <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
          <svg className="w-7 h-7 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          MiyahMap Status View
        </h2>
        <MapVisualization neighborhoods={neighborhoods} onSelectNeighborhood={setSelectedNeighborhood} />

        {selectedNeighborhood && (
          <div className="mt-6 p-4 border-t-2 border-gray-200 pt-6"> {/* Thicker border */}
            <h3 className="text-xl font-bold text-gray-800 mb-3">Details for {selectedNeighborhood.name}</h3> {/* Increased text size and spacing */}
            <p className="text-gray-800 text-base mb-3 leading-relaxed"> {/* Increased text size, leading */}
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(selectedNeighborhood.waterStatus)} mr-3`}>Water: {selectedNeighborhood.waterStatus}</span>
              {selectedNeighborhood.details.water}
            </p>
            <p className="text-gray-800 text-base mb-3 leading-relaxed"> {/* Increased text size, leading */}
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(selectedNeighborhood.powerStatus)} mr-3`}>Power: {selectedNeighborhood.powerStatus}</span>
              {selectedNeighborhood.details.power}
            </p>
            <p className="text-sm text-gray-600 mt-4">Last updated: {new Date(selectedNeighborhood.lastUpdated).toLocaleString()}</p>

            {/* Maps Grounding Information */}
            <h3 className="text-xl font-bold text-gray-800 mt-6 mb-3 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Maps Grounding Information
            </h3>
            {geolocationError && (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative mt-4" role="alert">
                <strong className="font-bold">Note:</strong>
                <span className="block sm:inline"> {geolocationError} Map results might be less precise.</span>
              </div>
            )}
            {loadingMapsGrounding && <LoadingSpinner message="Fetching relevant map locations..." />}
            {mapsGroundingError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mt-4" role="alert">
                <strong className="font-bold">Error!</strong>
                <span className="block sm:inline"> {mapsGroundingError}</span>
              </div>
            )}
            {mapsGroundingData && mapsGroundingData.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                {mapsGroundingData.map((chunk, index) => chunk.maps && (
                  <li key={index}>
                    <a
                      href={chunk.maps.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-medium inline-flex items-center"
                    >
                      {chunk.maps.title || "View on Google Maps"}
                      <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                    {chunk.maps.placeAnswerSources?.[0]?.reviewSnippets?.[0]?.text && (
                      <p className="text-sm text-gray-500 mt-1 italic">
                        "{chunk.maps.placeAnswerSources[0].reviewSnippets[0].text}"
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (!loadingMapsGrounding && !mapsGroundingError && selectedNeighborhood) ? (
              <p className="text-gray-600 mt-4">No specific map information found for this neighborhood yet.</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;