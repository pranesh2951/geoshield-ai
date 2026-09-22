export type CatchmentType =
  | "Urban Catchment (Metro River Basin & Undercarriage Lowlands)"
  | "Hilly Catchment (Western Ghats Slope & Landslide Corridor)";

export type SoilInfiltrationClass =
  | "Sandy-Loam (High Infiltration: 25 mm/hr)"
  | "Silty-Clay (Moderate Infiltration: 12 mm/hr)"
  | "Clayey Soil (Low Infiltration: 4 mm/hr)";

export interface SimulationParams {
  catchmentType: CatchmentType;
  nowcastHorizon: number; // +0.5h, 1.0h, 2.0h, 3.0h, 4.0h, 6.0h
  peakIntensity: number; // 0 to 180 mm/hr
  stormDirection: number; // 0 to 360 deg
  stormSpeed: number; // 5 to 60 km/h
  soilMoisture: number; // 0 to 100 %
  soilType: SoilInfiltrationClass;
  drainageClog: number; // 0 to 100 %
}

export interface ESP32Node {
  id: string;
  x: number;
  y: number;
  rainRate: number;
  soilMoisture: number;
  drainDepth: number;
  battery: number;
  status: "ONLINE" | "ALERT: OVERFLOW";
}

export interface GraphNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: "Vulnerable Lowland" | "Arterial Road" | "Transit Facility" | "Junction" | "Medical Facility" | "Safe Shelter" | "Emergency Services";
}

export interface GraphEdge {
  u: string;
  v: string;
  length: number;
  depth: number;
  passable: boolean;
}

export interface MonteCarloResult {
  p10Depth: number;
  p50Depth: number;
  p90Depth: number;
  p10Area: number;
  p50Area: number;
  p90Area: number;
  sortedDepths: number[];
  exceedanceProbs: number[];
  timeSteps: number[];
  fanP10: number[];
  fanP50: number[];
  fanP90: number[];
  probSubmergeSector4: number;
  probLandslideTrigger: number;
}

export interface SimulationOutputs {
  X: number[][];
  Y: number[][];
  Z: number[][];
  waterDepth: number[][];
  waterSurface: (number | null)[][];
  radarDbz: number[][];
  FS: number[][]; // Factor of Safety
  slopeDeg: number[][];
  peakDepth: number;
  submergedAreaKm2: number;
  criticalInundationAreaKm2: number;
  highLandslideCells: number;
  nodes: ESP32Node[];
  mcResult: MonteCarloResult;
  graphNodes: Record<string, GraphNode>;
  graphEdges: GraphEdge[];
  optimalEvacuationPath: string[];
}
