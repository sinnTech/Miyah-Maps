
import { Neighborhood, Report, ServiceStatus, ReportStatus, ReportType, BroadcastMessage } from '../types';

// Mock Data
const MOCK_NEIGHBORHOODS: Neighborhood[] = [
  {
    id: 'n1',
    name: 'Al-Amarat',
    waterStatus: ServiceStatus.YELLOW,
    powerStatus: ServiceStatus.RED,
    lastUpdated: '2024-07-29T10:00:00Z',
    details: {
      water: 'Water trucks Tuesday, Friday. Nearest working well: Al-Fateh Mosque (15 min walk). Contaminated alert for River Street.',
      power: 'No power for 10 days. Generator availability low. Sporadic service in commercial areas only.',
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
      power: 'Consistent power supply (10-14 hours/day) due to local generator efforts.',
    },
  },
  {
    id: 'n4',
    name: 'Al-Jazeera',
    waterStatus: ServiceStatus.YELLOW,
    powerStatus: ServiceStatus.RED,
    lastUpdated: '2024-07-29T11:45:00Z',
    details: {
      water: 'Limited water access. Only a few functional public taps. Long queues.',
      power: 'Complete power outage for over a week. No immediate restoration expected.',
    },
  },
  {
    id: 'n5',
    name: 'Khartoum North',
    waterStatus: ServiceStatus.RED,
    powerStatus: ServiceStatus.YELLOW,
    lastUpdated: '2024-07-27T22:00:00Z',
    details: {
      water: 'Water sources severely damaged. Relying on trucked water, often delayed.',
      power: 'Power comes and goes, very unpredictable. Affects charging points.',
    },
  },
  {
    id: 'n6',
    name: 'Omdurman',
    waterStatus: ServiceStatus.GREEN,
    powerStatus: ServiceStatus.RED,
    lastUpdated: '2024-07-29T09:00:00Z',
    details: {
      water: 'Relatively stable water supply due to functional community initiatives.',
      power: 'Total blackout for most areas. Few areas have private generators.',
    },
  },
];

const MOCK_REPORTS: Report[] = [
  {
    id: 'r1',
    neighborhoodId: 'n1',
    neighborhoodName: 'Al-Amarat',
    type: ReportType.WATER_QUALITY,
    description: 'River Street water tastes strange, might be contaminated.',
    timestamp: '2024-07-29T09:30:00Z',
    status: ReportStatus.PENDING,
    verificationCount: 2,
  },
  {
    id: 'r2',
    neighborhoodId: 'n3',
    neighborhoodName: 'Riyadh',
    type: ReportType.NEW_INSTALLATION,
    description: 'New hand-pump installed near Grand Mosque. Needs filter.',
    mediaUrl: 'https://picsum.photos/300/200',
    timestamp: '2024-07-28T14:00:00Z',
    status: ReportStatus.VERIFIED,
    verificationCount: 4,
  },
  {
    id: 'r3',
    neighborhoodId: 'n2',
    neighborhoodName: 'Burri',
    type: ReportType.WATER_AVAILABILITY,
    description: 'No water for 10 days in Burri East. Urgent need!',
    timestamp: '2024-07-28T08:00:00Z',
    status: ReportStatus.PENDING,
    verificationCount: 1,
  },
  {
    id: 'r4',
    neighborhoodId: 'n5',
    neighborhoodName: 'Khartoum North',
    type: ReportType.POWER_AVAILABILITY,
    description: 'Sporadic power in market area for 2 hours only.',
    timestamp: '2024-07-27T17:00:00Z',
    status: ReportStatus.VERIFIED,
    verificationCount: 3,
  },
  {
    id: 'r5',
    neighborhoodId: 'n1',
    neighborhoodName: 'Al-Amarat',
    type: ReportType.INFRASTRUCTURE_DAMAGE,
    description: 'Water pipe burst near main roundabout. Major leakage.',
    timestamp: '2024-07-29T11:00:00Z',
    status: ReportStatus.PENDING,
    verificationCount: 0,
  },
];

// In a real application, this would involve actual API calls (e.g., using fetch or axios)
// For this frontend-only example, we simulate async behavior with Promises and setTimeout.

export const fetchNeighborhoods = (): Promise<Neighborhood[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_NEIGHBORHOODS);
    }, 500);
  });
};

export const fetchReports = (): Promise<Report[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_REPORTS);
    }, 700);
  });
};

export const updateReportStatus = (reportId: string, status: ReportStatus): Promise<Report> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const reportIndex = MOCK_REPORTS.findIndex(r => r.id === reportId);
      if (reportIndex > -1) {
        MOCK_REPORTS[reportIndex].status = status;
        if (status === ReportStatus.VERIFIED) {
          MOCK_REPORTS[reportIndex].verificationCount = Math.max(MOCK_REPORTS[reportIndex].verificationCount, 3); // Ensure verified reports have at least 3 verifications
        }
        resolve(MOCK_REPORTS[reportIndex]);
      } else {
        reject(new Error('Report not found'));
      }
    }, 300);
  });
};

// New API function for submitting a report
interface SubmitReportPayload {
  neighborhoodId: string;
  type: ReportType;
  description: string;
  mediaFile?: File; // For simulating file upload
}

export const submitReport = (payload: SubmitReportPayload): Promise<Report> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const neighborhood = MOCK_NEIGHBORHOODS.find(n => n.id === payload.neighborhoodId);
      const newReport: Report = {
        id: `r${Date.now()}`,
        neighborhoodId: payload.neighborhoodId,
        neighborhoodName: neighborhood?.name || 'Unknown',
        type: payload.type,
        description: payload.description,
        mediaUrl: payload.mediaFile ? `https://picsum.photos/300/200?random=${Date.now()}` : undefined, // Mock media URL
        timestamp: new Date().toISOString(),
        status: ReportStatus.PENDING,
        verificationCount: 0,
      };
      MOCK_REPORTS.unshift(newReport); // Add to the beginning of the list
      console.log('Simulating report submission:', newReport);
      resolve(newReport);
    }, 1500); // Simulate network delay for submission
  });
};


export const sendBroadcastSMS = (
  neighborhoodIds: string[],
  message: string,
  language: string,
): Promise<BroadcastMessage> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newBroadcast: BroadcastMessage = {
        id: `b${Date.now()}`,
        neighborhoodIds,
        message,
        language,
        timestamp: new Date().toISOString(),
        sender: 'NGO Worker Sarah', // Mock sender
      };
      console.log('Simulating SMS broadcast:', newBroadcast);
      resolve(newBroadcast);
    }, 1000);
  });
};

// Function to simulate fetching aggregated data for the dashboard
export const fetchDashboardSummary = (): Promise<{
  neighborhoods: Neighborhood[];
  alerts: string[];
}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const waterScarcityAreas = MOCK_NEIGHBORHOODS.filter(n =>
        n.waterStatus === ServiceStatus.RED &&
        (new Date().getTime() - new Date(n.lastUpdated).getTime()) > (7 * 24 * 60 * 60 * 1000) // 7 days old
      ).map(n => n.name);

      const powerOutageAreas = MOCK_NEIGHBORHOODS.filter(n =>
        n.powerStatus === ServiceStatus.RED &&
        (new Date().getTime() - new Date(n.lastUpdated).getTime()) > (7 * 24 * 60 * 60 * 1000) // 7 days old
      ).map(n => n.name);

      const alerts: string[] = [];
      if (waterScarcityAreas.length > 0) {
        alerts.push(`${waterScarcityAreas.length} neighborhoods with severe water scarcity for over 7 days: ${waterScarcityAreas.join(', ')}`);
      }
      if (powerOutageAreas.length > 0) {
        alerts.push(`${powerOutageAreas.length} neighborhoods with prolonged power outage for over 7 days: ${powerOutageAreas.join(', ')}`);
      }
      if (MOCK_REPORTS.some(r => r.status === ReportStatus.PENDING)) {
        alerts.push(`There are ${MOCK_REPORTS.filter(r => r.status === ReportStatus.PENDING).length} pending reports requiring verification.`);
      }

      resolve({
        neighborhoods: MOCK_NEIGHBORHOODS,
        alerts,
      });
    }, 600);
  });
};
