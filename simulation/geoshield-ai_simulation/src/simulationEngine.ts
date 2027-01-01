import {
  SimulationParams,
  SimulationOutputs,
  ESP32Node,
  GraphNode,
  GraphEdge,
  MonteCarloResult
} from './types';

export const GRID_DIM = 50;
export const DX = 20.0; // 20m per cell -> 1000m domain

// Infiltration capacity mapping
const INFIL_MAP: Record<string, number> = {
  "Sandy-Loam (High Infiltration: 25 mm/hr)": 25.0,
  "Silty-Clay (Moderate Infiltration: 12 mm/hr)": 12.0,
  "Clayey Soil (Low Infiltration: 4 mm/hr)": 4.0
};

// Generate 1D and 2D coordinates
const xCoords = Array.from({ length: GRID_DIM }, (_, i) => (i / (GRID_DIM - 1)) * 1000);
const yCoords = Array.from({ length: GRID_DIM }, (_, i) => (i / (GRID_DIM - 1)) * 1000);

export function computeSimulation(params: SimulationParams): SimulationOutputs {
  const isHilly = params.catchmentType.includes("Hilly");
  const X: number[][] = [];
  const Y: number[][] = [];
  const Z: number[][] = [];

  // 1. Generate DEM Topography Z(x, y)
  for (let j = 0; j < GRID_DIM; j++) {
    const rowX: number[] = [];
    const rowY: number[] = [];
    const rowZ: number[] = [];
    const y = yCoords[j];

    for (let i = 0; i < GRID_DIM; i++) {
      const x = xCoords[i];
      rowX.push(x);
      rowY.push(y);

      let elev = 0;
      if (isHilly) {
        // Western Ghats slope, ridges, and steep ravine
        elev = 450 + 180 * Math.sin(x / 280) * Math.cos(y / 320) + 0.35 * x - 0.25 * y;
        elev += 45 * Math.sin(Math.sqrt((x - 500) ** 2 + (y - 500) ** 2) / 80);
        const gorge = 60 * Math.exp(-((x - y) ** 2) / (2 * 90 ** 2));
        elev -= gorge;
      } else {
        // Urban valley basin with river channel and depression sinks
        elev = 35 + 18 * Math.sin(x / 220) * Math.cos(y / 240);
        const river = 14 * Math.exp(-((y - 0.45 * x - 200) ** 2) / (2 * 80 ** 2));
        elev -= river;
        const sink1 = 8 * Math.exp(-((x - 300) ** 2 + (y - 650) ** 2) / (2 * 60 ** 2));
        const sink2 = 6 * Math.exp(-((x - 700) ** 2 + (y - 350) ** 2) / (2 * 80 ** 2));
        elev = elev - sink1 - sink2;
      }
      rowZ.push(Math.max(elev, 5.0));
    }
    X.push(rowX);
    Y.push(rowY);
    Z.push(rowZ);
  }

  // 2. Compute Slope Gradient Magnitude
  const slopeRad: number[][] = [];
  const slopeDeg: number[][] = [];
  let maxZ = -Infinity;
  let minZ = Infinity;

  for (let j = 0; j < GRID_DIM; j++) {
    const sRadRow: number[] = [];
    const sDegRow: number[] = [];
    for (let i = 0; i < GRID_DIM; i++) {
      const currentZ = Z[j][i];
      if (currentZ > maxZ) maxZ = currentZ;
      if (currentZ < minZ) minZ = currentZ;

      // Centered or forward/backward differences
      const prevX = i > 0 ? Z[j][i - 1] : currentZ;
      const nextX = i < GRID_DIM - 1 ? Z[j][i + 1] : currentZ;
      const dZdx = (nextX - prevX) / (2 * DX);

      const prevY = j > 0 ? Z[j - 1][i] : currentZ;
      const nextY = j < GRID_DIM - 1 ? Z[j + 1][i] : currentZ;
      const dZdy = (nextY - prevY) / (2 * DX);

      const grad = Math.sqrt(dZdx * dZdx + dZdy * dZdy);
      const angle = Math.atan(grad);
      sRadRow.push(angle);
      sDegRow.push((angle * 180) / Math.PI);
    }
    slopeRad.push(sRadRow);
    slopeDeg.push(sDegRow);
  }

  // 3. Hydrological Infiltration & Advection
  const baseInfil = INFIL_MAP[params.soilType] || 12.0;
  const effectiveInfil = baseInfil * (1.0 - Math.pow(params.soilMoisture / 100.0, 1.5));
  const drainCapacity = 38.0 * (1.0 - params.drainageClog / 100.0);

  // Storm advection vector
  const radAngle = (params.stormDirection * Math.PI) / 180.0;
  const vx = params.stormSpeed * Math.cos(radAngle) * (1000.0 / 3600.0);
  const vy = params.stormSpeed * Math.sin(radAngle) * (1000.0 / 3600.0);
  const deltaX = vx * (params.nowcastHorizon * 3600) * 0.15;
  const deltaY = vy * (params.nowcastHorizon * 3600) * 0.15;

  const cell1X = (350 + deltaX) % 1000;
  const cell1Y = (400 + deltaY) % 1000;
  const cell2X = (700 + deltaX * 0.8) % 1000;
  const cell2Y = (650 + deltaY * 0.8) % 1000;

  // 4. Dynamic Runoff, Radar Reflectivity, and Water Depth
  const radarDbz: number[][] = [];
  const waterDepth: number[][] = [];
  const waterSurface: (number | null)[][] = [];
  const FS: number[][] = [];

  let peakDepth = 0;
  let submergedCount = 0;
  let criticalCount = 0;
  let highLandslideCells = 0;

  // Geotechnical constants
  const gammaSat = 19.5; // kN/m^3
  const zSoil = 2.2;     // m regolith depth
  const cPrime = 12.0;   // kPa
  const phiRad = (28.0 * Math.PI) / 180.0;

  for (let j = 0; j < GRID_DIM; j++) {
    const rDbzRow: number[] = [];
    const wDepthRow: number[] = [];
    const wSurfRow: (number | null)[] = [];
    const fsRow: number[] = [];

    for (let i = 0; i < GRID_DIM; i++) {
      const x = X[j][i];
      const y = Y[j][i];
      const elev = Z[j][i];
      const slope = slopeRad[j][i];

      // Synthetic ConvLSTM advected rainfall R(x,y)
      const d1 = ((x - cell1X) ** 2 + (y - cell1Y) ** 2) / (2 * 160 ** 2);
      const d2 = ((x - cell2X) ** 2 + (y - cell2Y) ** 2) / (2 * 120 ** 2);
      const rPrecip =
        params.peakIntensity * 0.85 * Math.exp(-d1) +
        params.peakIntensity * 0.55 * Math.exp(-d2) +
        Math.max(0, params.peakIntensity * 0.12 * Math.sin(x / 120) * Math.cos(y / 120));

      // Marshall-Palmer Z = 200 * R^1.6 -> dBZ
      const rSafe = Math.max(rPrecip, 0.05);
      const zLinear = 200.0 * Math.pow(rSafe, 1.6);
      const dbz = Math.min(68, Math.max(10, 10.0 * Math.log10(zLinear)));
      rDbzRow.push(dbz);

      // Hydrological runoff & sink accumulation
      const directRunoff = Math.max(0, rPrecip - effectiveInfil);
      const netExcess = Math.max(0, directRunoff - drainCapacity);

      // Topographic sink retention
      const invElev = maxZ - elev;
      const slopeFactor = Math.exp(-slope * 2.2);
      const drainageAccum = (invElev / ((maxZ - minZ) + 1e-4)) * slopeFactor;

      let depth = (netExcess / 1000.0) * (params.nowcastHorizon * 1.8) * (1.0 + 3.5 * drainageAccum);
      depth = Math.min(3.2, Math.max(0, depth));

      wDepthRow.push(depth);
      if (depth > peakDepth) peakDepth = depth;
      if (depth > 0.15) submergedCount++;
      if (depth > 0.6) criticalCount++;

      // 3D water surface overlay
      if (depth > 0.05) {
        wSurfRow.push(elev + depth);
      } else {
        wSurfRow.push(null);
      }

      // Geotechnical slope stability (Factor of Safety)
      const porePressure = 9.81 * (depth + (params.soilMoisture / 100.0) * 0.8);
      const thetaSafe = Math.max(slope, (2.0 * Math.PI) / 180.0);
      const resistingStress = cPrime + Math.max(0, gammaSat * zSoil * Math.cos(thetaSafe) ** 2 - porePressure) * Math.tan(phiRad);
      const drivingStress = gammaSat * zSoil * Math.sin(thetaSafe) * Math.cos(thetaSafe);
      const factorOfSafety = Math.max(0.1, resistingStress / Math.max(drivingStress, 0.1));
      fsRow.push(factorOfSafety);

      if (factorOfSafety < 1.15) highLandslideCells++;
    }

    radarDbz.push(rDbzRow);
    waterDepth.push(wDepthRow);
    waterSurface.push(wSurfRow);
    FS.push(fsRow);
  }

  const submergedAreaKm2 = (submergedCount * (DX * DX)) / 1e6;
  const criticalInundationAreaKm2 = (criticalCount * (DX * DX)) / 1e6;

  // 5. Simulated 48 ESP32 Edge Telemetry Nodes
  const nodes: ESP32Node[] = [];
  const nodeSeeds = [
    [120, 180], [280, 140], [420, 190], [620, 110], [780, 160], [890, 240],
    [150, 310], [240, 380], [380, 320], [510, 360], [670, 340], [840, 390],
    [90, 480], [210, 520], [350, 490], [490, 530], [630, 480], [750, 520],
    [880, 470], [130, 640], [270, 670], [410, 630], [560, 660], [720, 620],
    [860, 650], [940, 710], [160, 780], [310, 810], [450, 790], [590, 830],
    [710, 800], [830, 840], [920, 880], [80, 890], [220, 920], [360, 940],
    [500, 910], [650, 930], [790, 940], [180, 220], [330, 270], [470, 240],
    [610, 260], [750, 280], [290, 430], [430, 410], [570, 440], [710, 420]
  ];

  for (let idx = 0; idx < nodeSeeds.length; idx++) {
    const [nx, ny] = nodeSeeds[idx];
    const gx = Math.min(GRID_DIM - 1, Math.max(0, Math.floor(nx / DX)));
    const gy = Math.min(GRID_DIM - 1, Math.max(0, Math.floor(ny / DX)));

    const depth = waterDepth[gy][gx];
    const rVal = (radarDbz[gy][gx] - 10) * 1.5;
    const moist = Math.min(100, Math.max(10, params.soilMoisture + ((idx % 7) - 3) * 2));

    nodes.push({
      id: `ESP32-NODE-${(idx + 1).toString().padStart(3, '0')}`,
      x: nx,
      y: ny,
      rainRate: Math.max(0, Math.round(rVal * 10) / 10),
      soilMoisture: Math.round(moist),
      drainDepth: Math.round(depth * 100) / 100,
      battery: 82 + ((idx * 3) % 18),
      status: depth > 0.4 ? "ALERT: OVERFLOW" : "ONLINE"
    });
  }

  // 6. Monte Carlo Uncertainty Engine (N=500 stochastic runs)
  const NUM_MC = 500;
  const mcDepths: number[] = [];
  let submerge4Count = 0;
  let landslideTriggerCount = 0;

  for (let m = 0; m < NUM_MC; m++) {
    // Normal pseudo-random sampling
    const u1 = Math.random() || 0.001;
    const u2 = Math.random() || 0.001;
    const randNorm = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);

    const stochRain = Math.max(0, Math.min(220, params.peakIntensity + randNorm * (params.peakIntensity * 0.18)));
    const stochInfil = effectiveInfil * (0.65 + Math.random() * 0.7);
    const stochClog = Math.random() * 100.0;
    const stochDrainCap = 38.0 * (1.0 - stochClog / 100.0);

    const stochRunoff = Math.max(0, stochRain - stochInfil);
    const stochExcess = Math.max(0, stochRunoff - stochDrainCap);
    const dVal = (stochExcess / 1000.0) * (params.nowcastHorizon * 1.8) * 4.2;

    mcDepths.push(dVal);
    if (dVal > 0.45) submerge4Count++;
    if (stochExcess > 40.0) landslideTriggerCount++;
  }

  mcDepths.sort((a, b) => a - b);
  const p10Depth = mcDepths[Math.floor(NUM_MC * 0.1)];
  const p50Depth = mcDepths[Math.floor(NUM_MC * 0.5)];
  const p90Depth = mcDepths[Math.floor(NUM_MC * 0.9)];

  const p10Area = Math.min(0.98, Math.max(0.05, (p10Depth / 1.8) * 0.7));
  const p50Area = Math.min(0.98, Math.max(0.05, (p50Depth / 1.8) * 0.7));
  const p90Area = Math.min(0.98, Math.max(0.05, (p90Depth / 1.8) * 0.7));

  // Exceedance probability curve
  const sortedDepths = [...mcDepths];
  const exceedanceProbs = sortedDepths.map((_, i) => (1.0 - i / NUM_MC) * 100.0);

  // Fan Chart 0-6h
  const timeSteps = [0.0, 0.5, 1.0, 2.0, 3.0, 4.0, 6.0];
  const fanP10 = timeSteps.map(t => p10Depth * Math.pow(t / (params.nowcastHorizon + 0.001), 0.8));
  const fanP50 = timeSteps.map(t => p50Depth * Math.pow(t / (params.nowcastHorizon + 0.001), 0.8));
  const fanP90 = timeSteps.map(t => p90Depth * Math.pow(t / (params.nowcastHorizon + 0.001), 0.8));

  const mcResult: MonteCarloResult = {
    p10Depth,
    p50Depth,
    p90Depth,
    p10Area,
    p50Area,
    p90Area,
    sortedDepths,
    exceedanceProbs,
    timeSteps,
    fanP10,
    fanP50,
    fanP90,
    probSubmergeSector4: (submerge4Count / NUM_MC) * 100,
    probLandslideTrigger: (landslideTriggerCount / NUM_MC) * 100
  };

  // 7. Municipal Evacuation Road Network & Dijkstra Safe Pathfinding
  const graphNodes: Record<string, GraphNode> = {
    "slum_alpha": { id: "slum_alpha", name: "Slum Alpha (Pop: 3,200)", x: 200, y: 300, type: "Vulnerable Lowland" },
    "sector_4": { id: "sector_4", name: "Sector 4 Underpass", x: 350, y: 480, type: "Arterial Road" },
    "metro_hub": { id: "metro_hub", name: "Metro Station Hub", x: 600, y: 380, type: "Transit Facility" },
    "junction_west": { id: "junction_west", name: "Arterial Junction West", x: 250, y: 680, type: "Junction" },
    "hospital_gen": { id: "hospital_gen", name: "Hospital General", x: 780, y: 750, type: "Medical Facility" },
    "shelter_stadium": { id: "shelter_stadium", name: "Shelter Stadium Alpha", x: 820, y: 250, type: "Safe Shelter" },
    "shelter_school": { id: "shelter_school", name: "Shelter High School", x: 200, y: 850, type: "Safe Shelter" },
    "fire_station": { id: "fire_station", name: "Fire Station North", x: 520, y: 820, type: "Emergency Services" }
  };

  const rawEdges = [
    { u: "slum_alpha", v: "sector_4", length: 280 },
    { u: "slum_alpha", v: "junction_west", length: 390 },
    { u: "sector_4", v: "metro_hub", length: 310 },
    { u: "sector_4", v: "junction_west", length: 240 },
    { u: "metro_hub", v: "shelter_stadium", length: 290 },
    { u: "metro_hub", v: "hospital_gen", length: 420 },
    { u: "junction_west", v: "shelter_school", length: 210 },
    { u: "junction_west", v: "fire_station", length: 360 },
    { u: "fire_station", v: "hospital_gen", length: 310 },
    { u: "hospital_gen", v: "shelter_stadium", length: 490 }
  ];

  const graphEdges: GraphEdge[] = rawEdges.map(edge => {
    const nodeU = graphNodes[edge.u];
    const nodeV = graphNodes[edge.v];
    const midX = Math.min(GRID_DIM - 1, Math.max(0, Math.floor(((nodeU.x + nodeV.x) / 2) / DX)));
    const midY = Math.min(GRID_DIM - 1, Math.max(0, Math.floor(((nodeU.y + nodeV.y) / 2) / DX)));
    const roadDepth = waterDepth[midY][midX];
    const passable = roadDepth <= 0.30;
    return {
      u: edge.u,
      v: edge.v,
      length: edge.length,
      depth: roadDepth,
      passable
    };
  });

  // Dijkstra shortest path from "slum_alpha" to safe shelters
  function dijkstra(start: string, targets: string[]): string[] {
    const adj: Record<string, { to: string; weight: number }[]> = {};
    for (const edge of graphEdges) {
      if (!edge.passable) continue;
      if (!adj[edge.u]) adj[edge.u] = [];
      if (!adj[edge.v]) adj[edge.v] = [];
      adj[edge.u].push({ to: edge.v, weight: edge.length });
      adj[edge.v].push({ to: edge.u, weight: edge.length });
    }

    const dist: Record<string, number> = {};
    const prev: Record<string, string | null> = {};
    const unvisited = new Set(Object.keys(graphNodes));

    for (const n of Object.keys(graphNodes)) {
      dist[n] = Infinity;
      prev[n] = null;
    }
    dist[start] = 0;

    while (unvisited.size > 0) {
      let closest: string | null = null;
      let minD = Infinity;
      for (const n of unvisited) {
        if (dist[n] < minD) {
          minD = dist[n];
          closest = n;
        }
      }
      if (!closest || minD === Infinity) break;
      unvisited.delete(closest);

      if (targets.includes(closest)) {
        // Reconstruct path
        const path: string[] = [];
        let curr: string | null = closest;
        while (curr) {
          path.unshift(curr);
          curr = prev[curr];
        }
        return path[0] === start ? path : [];
      }

      for (const neighbor of adj[closest] || []) {
        const alt = dist[closest] + neighbor.weight;
        if (alt < dist[neighbor.to]) {
          dist[neighbor.to] = alt;
          prev[neighbor.to] = closest;
        }
      }
    }
    return [];
  }

  const optimalEvacuationPath = dijkstra("slum_alpha", ["shelter_school", "shelter_stadium"]);

  return {
    X,
    Y,
    Z,
    waterDepth,
    waterSurface,
    radarDbz,
    FS,
    slopeDeg,
    peakDepth,
    submergedAreaKm2,
    criticalInundationAreaKm2,
    highLandslideCells,
    nodes,
    mcResult,
    graphNodes,
    graphEdges,
    optimalEvacuationPath
  };
}

// Compute SHA-256 for CAP signature seal
export async function computeSHA256(text: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
