
export enum ServiceStatus {
  GREEN = 'green', // All good, or readily available
  YELLOW = 'yellow', // Intermittent, some issues, or limited availability
  RED = 'red', // Severe scarcity, outage, or critical contamination
  GREY = 'grey', // Unknown or no data
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface Neighborhood {
  id: string;
  name: string;
  waterStatus: ServiceStatus;
  powerStatus: ServiceStatus;
  lastUpdated: string; // ISO 8601 date string
  location?: LatLng; // Optional for map display, but we'll use neighborhood name for now
  details: {
    water: string;
    power: string;
  }
}

export enum ReportStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  DISMISSED = 'dismissed',
}

export enum ReportType {
  WATER_AVAILABILITY = 'water_availability',
  WATER_QUALITY = 'water_quality',
  POWER_AVAILABILITY = 'power_availability',
  NEW_INSTALLATION = 'new_installation',
  INFRASTRUCTURE_DAMAGE = 'infrastructure_damage',
  OTHER = 'other',
}

export interface Report {
  id: string;
  neighborhoodId: string;
  neighborhoodName: string;
  type: ReportType;
  description: string;
  mediaUrl?: string; // URL for photo/voice note
  timestamp: string; // ISO 8601 date string
  status: ReportStatus;
  verificationCount: number;
}

export interface BroadcastMessage {
  id: string;
  neighborhoodIds: string[];
  message: string;
  language: string;
  timestamp: string;
  sender: string;
}

// New interfaces for Google Maps Grounding
export interface GoogleMapsGroundingMapItem {
  uri: string;
  title?: string;
  placeAnswerSources?: {
    reviewSnippets?: {
      text: string;
    }[];
  }[];
}

export interface GoogleMapsGroundingChunk {
  maps?: GoogleMapsGroundingMapItem;
}