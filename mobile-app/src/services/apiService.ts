import { Neighborhood, Report, ServiceStatus, ReportStatus, ReportType } from '../types';

// Mock Data - This data would ideally be fetched once and then synchronized offline.
const MOCK_NEIGHBORHOODS: Neighborhood[] = [
  {
    id: 'n1',
    name: 'Al-Amarat',
    waterStatus: ServiceStatus.YELLOW,
    powerStatus: ServiceStatus.RED,
    lastUpdated: '2024-07-29T10:00:00Z',
    details: {
      water: 'Water trucks Tuesday, Friday. Nearest working well: Al-Fateh Mosque, 15 minutes walk. Contaminated alert for River Street water.',
      power: 'No power for 10 days. Sporadic service in commercial areas only.',
    },
  },
  {
    id: 'n2',
    name: 'Burri',
    waterStatus: ServiceStatus.RED,
    powerStatus: ServiceStatus.YELLOW,
    lastUpdated: '2024-07-28T18:30:00Z',
    details: {
      water: 'Water scarcity critical for 12 days. Emergency deliveries being coordinated. Use boiled water.',
      power: 'Intermittent power (4-6 hours/day). Main grid connection unstable.',
    },
  },
  {
    id: 'n3',
    name: 'Riyadh',
    waterStatus: ServiceStatus.GREEN,
    powerStatus: ServiceStatus.GREEN,
    lastUpdated: '2024-07-29T08:15:00Z',
    details: {
      water: 'Water supply stable. Few local wells active.',
      power: 'Consistent power supply (10-14 hours/day).',
    },
  },
];

// In a real mobile app, these functions would first check local storage/offline cache
// and only attempt network requests if online or if data is stale.
// Data submission would queue locally and sync when connection is available (or via Bluetooth).

export const fetchNeighborhoods = (): Promise<Neighborhood[]> => {
  return new Promise((resolve) => {
    // Simulate network delay for fetching initial data
    setTimeout(() => {
      console.log("Simulating fetchNeighborhoods (potentially from local cache)");
      resolve(MOCK_NEIGHBORHOODS);
    }, 500);
  });
};

interface SubmitReportPayload {
  neighborhoodId: string;
  type: ReportType;
  description: string;
  mediaUri?: string; // URI to local file for upload
}

export const submitReport = (payload: SubmitReportPayload): Promise<Report> => {
  return new Promise((resolve, reject) => {
    // In a real app:
    // 1. Save report to local offline queue.
    // 2. Attempt to upload if online.
    // 3. If offline, mark for Bluetooth sync or "data mule" upload.
    setTimeout(() => {
      console.log("Simulating submitReport (queued for offline/online sync):", payload);
      const newReport: Report = {
        id: `r${Date.now()}`,
        neighborhoodId: payload.neighborhoodId,
        neighborhoodName: MOCK_NEIGHBORHOODS.find(n => n.id === payload.neighborhoodId)?.name || 'Unknown',
        type: payload.type,
        description: payload.description,
        mediaUrl: payload.mediaUri ? `mock_remote_uri/${Date.now()}_media.jpg` : undefined,
        timestamp: new Date().toISOString(),
        status: ReportStatus.PENDING, // Always pending until verified by NGO
        verificationCount: 0,
      };
      // In a real app, this would be added to the local DB, not just resolved.
      resolve(newReport);
    }, 2000); // Simulate longer delay for submission
  });
};

// --- Conceptual Offline and Bluetooth Services (Not Implemented) ---

export const bluetoothService = {
  // Conceptual function to start Bluetooth scanning and data sync
  startMeshSync: async () => {
    console.log("CONCEPTUAL: Starting Bluetooth LE mesh sync...");
    // This would involve native modules for BLE, scanning for nearby MiyahMap devices,
    // establishing connections, and exchanging compressed data payloads.
    return new Promise(resolve => setTimeout(() => {
      console.log("CONCEPTUAL: Bluetooth sync initiated. Data exchange in background.");
      resolve(true);
    }, 1000));
  },
  // Conceptual function to send pending reports via Bluetooth
  sendQueuedReports: async (reports: Report[]) => {
    console.log("CONCEPTUAL: Sending queued reports via Bluetooth:", reports.length);
    // Logic to compress and send reports to a nearby peer.
    // Acknowledgment and removal from queue upon successful transfer.
    return new Promise(resolve => setTimeout(() => {
      console.log("CONCEPTUAL: Queued reports sent via Bluetooth (mock).");
      resolve(true);
    }, 1500));
  },
  // Conceptual function to receive data from nearby peers
  receiveUpdates: async (): Promise<Neighborhood[]> => {
    console.log("CONCEPTUAL: Listening for incoming data via Bluetooth...");
    // Logic to receive compressed neighborhood updates and integrate into local storage.
    return new Promise(resolve => setTimeout(() => {
      const mockUpdates: Neighborhood[] = [
        // Example of a received update
        {
          id: 'n1',
          name: 'Al-Amarat',
          waterStatus: ServiceStatus.GREEN, // Updated status
          powerStatus: ServiceStatus.YELLOW,
          lastUpdated: new Date().toISOString(),
          details: { water: 'Water now available in most areas.', power: 'Still intermittent.' }
        }
      ];
      console.log("CONCEPTUAL: Received mock updates via Bluetooth:", mockUpdates);
      resolve(mockUpdates);
    }, 2000));
  }
};

export const offlineDataService = {
  // Conceptual function to initialize local database
  initDatabase: async () => {
    console.log("CONCEPTUAL: Initializing offline database...");
    // This would use a library like WatermelonDB, Realm, or SQLite directly.
    return Promise.resolve();
  },
  // Conceptual function to save data to local storage
  saveDataLocally: async (key: string, data: any) => {
    console.log(`CONCEPTUAL: Saving data for ${key} to local storage.`);
    // This would use AsyncStorage or the local database.
    return Promise.resolve();
  },
  // Conceptual function to load dataLocally from local storage
  loadDataLocally: async (key: string) => {
    console.log(`CONCEPTUAL: Loading data for ${key} from local storage.`);
    // This would use AsyncStorage or the local database.
    return Promise.resolve(null); // Return null for mock
  }
};