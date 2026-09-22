export type RoleType = 'ndrf_sdrf' | 'municipal_police' | 'citizen';

export type ScenarioType = 'P10' | 'P50' | 'P90';

export interface MapLayerState {
  radar: boolean;
  flood: boolean;
  soil: boolean;
  iot: boolean;
  evac: boolean;
  assets: boolean;
  contours: boolean;
}

export interface IoTNode {
  id: string;
  name: string;
  sector: string;
  rainRateMmHr: number;
  soilMoisturePct: number;
  drainWaterLevelM: number;
  drainMaxDepthM: number;
  siltationMarginPct: number;
  batteryPct: number;
  status: 'active' | 'mesh_sync' | 'low_battery' | 'alert';
  rssiDbm: number;
  coords: { x: number; y: number }; // Relative canvas coords (0-1000)
  lat: number;
  lng: number;
}

export interface ThreatAsset {
  id: string;
  name: string;
  type: 'metro' | 'power' | 'slum' | 'bridge' | 'hospital' | 'underpass';
  sector: string;
  elevationM: number;
  criticalWaterThresholdM: number;
  currentWaterDepthM: number;
  timeToSubmergeMins: number;
  status: 'safe' | 'warning' | 'critical' | 'defended';
  pumpsDeployed: number;
  barrierActive: boolean;
  coords: { x: number; y: number };
}

export interface SafeShelter {
  id: string;
  name: string;
  elevationM: number;
  capacityMax: number;
  capacityCurrent: number;
  status: 'open' | 'filling' | 'full';
  distanceKm: number;
  hasMedicalPost: boolean;
  coords: { x: number; y: number };
}

export interface RescueTicket {
  id: string;
  priority: 'red' | 'amber' | 'green';
  locationName: string;
  sector: string;
  victimCount: number;
  situation: string;
  status: 'pending' | 'dispatched' | 'rescued';
  assignedUnit?: string;
  timestamp: string;
  coords: { x: number; y: number };
}

export interface CAPAlertPayload {
  identifier: string;
  sender: string;
  sentUtc: string;
  status: 'Actual';
  msgType: 'Alert';
  scope: 'Public';
  urgency: 'Immediate' | 'Expected' | 'Future';
  severity: 'Extreme' | 'Severe' | 'Moderate';
  certainty: 'Observed' | 'Likely';
  event: string;
  category: 'Met' | 'Geo' | 'Safety';
  headline: string;
  description: string;
  instruction: string;
  areaDesc: string;
  polygonCoords: string;
  contact: string;
  sha256Signature: string;
}

export interface CrowdsourcedReport {
  id: string;
  timestamp: string;
  reporterName: string;
  phone: string;
  sector: string;
  waterDepthCm: number;
  description: string;
  isTrapped: boolean;
  status: 'verified' | 'investigating';
}
