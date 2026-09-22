import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MapLayerState, ScenarioType, IoTNode, ThreatAsset, SafeShelter } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Crosshair, Navigation, AlertTriangle, ShieldCheck } from 'lucide-react';

interface GisMapCanvasProps {
  layers: MapLayerState;
  nowcastHour: number;
  scenario: ScenarioType;
  iotNodes: IoTNode[];
  threatAssets: ThreatAsset[];
  shelters: SafeShelter[];
  selectedNode: IoTNode | null;
  onSelectNode: (node: IoTNode | null) => void;
  selectedAsset: ThreatAsset | null;
  onSelectAsset: (asset: ThreatAsset | null) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const GisMapCanvas: React.FC<GisMapCanvasProps> = ({
  layers,
  nowcastHour,
  scenario,
  iotNodes,
  threatAssets,
  shelters,
  selectedNode,
  onSelectNode,
  selectedAsset,
  onSelectAsset,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Pan and Zoom state
  const [scale, setScale] = useState<number>(1.0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredInfo, setHoveredInfo] = useState<{ title: string; subtitle: string; x: number; y: number; badgeColor: string } | null>(null);
  const [radarAngle, setRadarAngle] = useState<number>(0);

  // Radar sweep animation tick
  useEffect(() => {
    let animId: number;
    const animate = () => {
      setRadarAngle((prev) => (prev + 0.02) % (Math.PI * 2));
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Multiplier based on scenario
  const scenarioMultiplier = scenario === 'P10' ? 0.6 : scenario === 'P50' ? 1.0 : 1.45;
  // Dynamic growth of flood and storm cell based on nowcastHour (0 to 6)
  const timeFactor = 1 + (nowcastHour / 6) * 0.85;

  const handleZoom = (delta: number) => {
    setScale((prev) => Math.min(Math.max(prev + delta, 0.7), 2.8));
  };

  const resetView = () => {
    setScale(1.0);
    setOffset({ x: 0, y: 0 });
  };

  // Main canvas render loop
  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    // Dark Tactical Background
    ctx.fillStyle = '#080E18';
    ctx.fillRect(0, 0, width, height);

    // Apply Pan and Zoom Transform
    ctx.translate(offset.x + width / 2, offset.y + height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);

    // Draw GIS Tactical Grid coordinates
    ctx.strokeStyle = '#121F33';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // BASE LAYER: Catchment Hill Slopes (Terrain Elevation shading)
    const hillGradient = ctx.createRadialGradient(width * 0.78, height * 0.32, 20, width * 0.78, height * 0.32, 280);
    hillGradient.addColorStop(0, '#1E2D44');
    hillGradient.addColorStop(0.5, '#142135');
    hillGradient.addColorStop(1, '#080E1800');
    ctx.fillStyle = hillGradient;
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.32, 280, 0, Math.PI * 2);
    ctx.fill();

    // Catchment Lowland Basin Depression (Mithi Corridor)
    const basinGrad = ctx.createRadialGradient(width * 0.44, height * 0.54, 40, width * 0.44, height * 0.54, 300);
    basinGrad.addColorStop(0, '#0D1A2D');
    basinGrad.addColorStop(1, '#080E1800');
    ctx.fillStyle = basinGrad;
    ctx.beginPath();
    ctx.ellipse(width * 0.44, height * 0.54, 260, 180, -Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();

    // BASE LAYER: River Network (Mithi River Basin to Mahim Estuary)
    ctx.beginPath();
    ctx.moveTo(width * 0.68, height * 0.18);
    ctx.bezierCurveTo(
      width * 0.58, height * 0.34,
      width * 0.48, height * 0.42,
      width * 0.43, height * 0.52
    );
    ctx.bezierCurveTo(
      width * 0.38, height * 0.62,
      width * 0.28, height * 0.66,
      width * 0.18, height * 0.72
    );
    ctx.strokeStyle = '#006699';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // River inner flow core
    ctx.strokeStyle = '#00A8E8';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Tributaries
    ctx.beginPath();
    ctx.moveTo(width * 0.34, height * 0.42);
    ctx.quadraticCurveTo(width * 0.38, height * 0.48, width * 0.43, height * 0.52);
    ctx.strokeStyle = '#00669988';
    ctx.lineWidth = 5;
    ctx.stroke();

    // ROAD NETWORK (Secondary and Arterial Highways)
    const roads = [
      // Western Express Highway
      [
        { x: width * 0.28, y: height * 0.15 },
        { x: width * 0.29, y: height * 0.40 },
        { x: width * 0.32, y: height * 0.65 },
        { x: width * 0.34, y: height * 0.88 },
      ],
      // Santacruz Chembur Link Road
      [
        { x: width * 0.22, y: height * 0.45 },
        { x: width * 0.46, y: height * 0.46 },
        { x: width * 0.72, y: height * 0.48 },
      ],
      // BKC Connector Expressway
      [
        { x: width * 0.32, y: height * 0.58 },
        { x: width * 0.52, y: height * 0.54 },
        { x: width * 0.64, y: height * 0.48 },
      ],
      // Eastern Express Highway
      [
        { x: width * 0.68, y: height * 0.15 },
        { x: width * 0.67, y: height * 0.42 },
        { x: width * 0.62, y: height * 0.85 },
      ],
    ];

    roads.forEach((road) => {
      ctx.beginPath();
      ctx.moveTo(road[0].x, road[0].y);
      for (let i = 1; i < road.length; i++) {
        ctx.lineTo(road[i].x, road[i].y);
      }
      ctx.strokeStyle = '#273854';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Road center dashed line
      ctx.strokeStyle = '#3C5274';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // LAYER: Soil Vulnerability & Landslide Slip Heatmap
    if (layers.soil) {
      // Zone A: Stable Ridge (Green)
      ctx.beginPath();
      ctx.arc(width * 0.82, height * 0.22, 75, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Zone B: Saturated Slopes (Amber/Yellow)
      ctx.beginPath();
      ctx.ellipse(width * 0.74, height * 0.36, 100, 75, Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 183, 3, 0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 183, 3, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Zone C: Critical Liquefaction & Slip Risk (Red)
      ctx.beginPath();
      ctx.ellipse(width * 0.71, height * 0.42, 60, 45, Math.PI / 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 75, 75, 0.32)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 75, 75, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label on Slip Risk
      ctx.fillStyle = '#FFAAAA';
      ctx.font = '10px JetBrains Mono';
      ctx.fillText('CRITICAL SLIP RISK (98% SAT)', width * 0.64, height * 0.42);
    }

    // LAYER: Flood Inundation Extent & Water Contours
    if (layers.flood) {
      const floodRadius1 = 150 * timeFactor * scenarioMultiplier;
      const floodRadius2 = 95 * timeFactor * scenarioMultiplier;
      const floodRadius3 = 70 * timeFactor * scenarioMultiplier;

      // 0.1m - 0.5m Shallow ankle depth (Light translucent blue)
      ctx.beginPath();
      ctx.ellipse(width * 0.44, height * 0.54, floodRadius1, floodRadius1 * 0.72, -Math.PI / 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 212, 255, 0.15)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 0.5m - 1.2m Submerged Zone (Medium Deep Azure)
      ctx.beginPath();
      ctx.ellipse(width * 0.43, height * 0.55, floodRadius2, floodRadius2 * 0.68, -Math.PI / 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 136, 255, 0.28)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 136, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // >1.5m - 2.5m Critical Submergence Core (Deep Crimson / Violet Inundation)
      ctx.beginPath();
      ctx.ellipse(width * 0.40, height * 0.57, floodRadius3, floodRadius3 * 0.6, -Math.PI / 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 75, 75, 0.38)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 75, 75, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Depth contour annotations
      ctx.fillStyle = '#00D4FF';
      ctx.font = '10px JetBrains Mono';
      ctx.fillText('0.3m Contour', width * 0.44 + floodRadius1 * 0.6, height * 0.52);

      ctx.fillStyle = '#FFB703';
      ctx.fillText('0.8m Contour', width * 0.43 + floodRadius2 * 0.6, height * 0.54);

      ctx.fillStyle = '#FF4B4B';
      ctx.fillText('2.2m CRITICAL DEPTH', width * 0.38, height * 0.57);

      // IMPASSABLE ROAD SECTIONS (Crosshatch Red Pattern where depth > 0.3m)
      const impassableUnderpass = { x: width * 0.31, y: height * 0.44 };
      ctx.save();
      ctx.beginPath();
      ctx.rect(impassableUnderpass.x - 28, impassableUnderpass.y - 12, 56, 24);
      ctx.fillStyle = 'rgba(255, 75, 75, 0.3)';
      ctx.fill();
      ctx.strokeStyle = '#FF4B4B';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crosshatch stripes
      ctx.beginPath();
      for (let i = -24; i < 28; i += 8) {
        ctx.moveTo(impassableUnderpass.x + i, impassableUnderpass.y - 12);
        ctx.lineTo(impassableUnderpass.x + i + 10, impassableUnderpass.y + 12);
      }
      ctx.strokeStyle = '#FF4B4B';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#FF7777';
      ctx.font = 'bold 9px JetBrains Mono';
      ctx.fillText('IMPASSABLE (>0.3m)', impassableUnderpass.x - 38, impassableUnderpass.y - 16);
    }

    // LAYER: Doppler Radar Reflectivity (dBZ) Storm Cell & Sweep
    if (layers.radar) {
      const radarCenterX = width * 0.46;
      const radarCenterY = height * 0.48;
      const stormRadius = 140 * timeFactor;

      // Concentric reflectivity contours (dBZ)
      const radGrad = ctx.createRadialGradient(radarCenterX, radarCenterY, 10, radarCenterX, radarCenterY, stormRadius);
      radGrad.addColorStop(0, 'rgba(217, 70, 239, 0.45)'); // >55 dBZ purple
      radGrad.addColorStop(0.35, 'rgba(239, 68, 68, 0.35)'); // 50 dBZ red
      radGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.28)'); // 40 dBZ amber
      radGrad.addColorStop(0.85, 'rgba(16, 185, 129, 0.18)'); // 25 dBZ green
      radGrad.addColorStop(1, 'rgba(0, 212, 255, 0.0)');

      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(radarCenterX, radarCenterY, stormRadius, 0, Math.PI * 2);
      ctx.fill();

      // Radar Range Rings
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
      ctx.lineWidth = 1;
      [60, 120, 180].forEach((r) => {
        ctx.beginPath();
        ctx.arc(radarCenterX, radarCenterY, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Rotating Radar Sweep Arm
      ctx.save();
      ctx.translate(radarCenterX, radarCenterY);
      ctx.rotate(radarAngle);
      const sweepGrad = ctx.createLinearGradient(0, 0, 180, 0);
      sweepGrad.addColorStop(0, 'rgba(0, 212, 255, 0.8)');
      sweepGrad.addColorStop(1, 'rgba(0, 212, 255, 0.0)');

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 180, -0.35, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 212, 255, 0.12)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(180, 0);
      ctx.strokeStyle = '#00D4FF';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // LAYER: Safe Evacuation Routes & High-Ground Shelters
    if (layers.evac) {
      // Safe Green Route Pathfinding Vector
      ctx.beginPath();
      ctx.moveTo(width * 0.38, height * 0.59); // From Dharavi Lowlands
      ctx.lineTo(width * 0.44, height * 0.46); // Up to elevated link
      ctx.lineTo(width * 0.54, height * 0.35); // Reaching Vidyanagari Shelter
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Route 2: Towards Bandra Reclamation
      ctx.beginPath();
      ctx.moveTo(width * 0.31, height * 0.48);
      ctx.lineTo(width * 0.23, height * 0.50);
      ctx.lineTo(width * 0.18, height * 0.52);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Render Shelters
      shelters.forEach((shl) => {
        const sx = (shl.coords.x / 1000) * width;
        const sy = (shl.coords.y / 1000) * height;

        ctx.beginPath();
        ctx.arc(sx, sy, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#064E3B';
        ctx.fill();
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Shelter Icon symbol (H for haven or shield)
        ctx.fillStyle = '#34D399';
        ctx.font = 'bold 11px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', sx, sy);

        // Shelter Tag
        ctx.fillStyle = '#10B981';
        ctx.font = '10px Plus Jakarta Sans';
        ctx.fillText(shl.name.split(' ')[0] + ` (${shl.elevationM}m)`, sx, sy + 22);
      });
    }

    // LAYER: Critical Infrastructure Threat Assets
    if (layers.assets) {
      threatAssets.forEach((ast) => {
        const ax = (ast.coords.x / 1000) * width;
        const ay = (ast.coords.y / 1000) * height;

        const isCritical = ast.status === 'critical';
        const color = isCritical ? '#FF4B4B' : ast.status === 'warning' ? '#FFB703' : '#10B981';

        // Outer pulsing ring for critical assets
        if (isCritical) {
          ctx.beginPath();
          ctx.arc(ax, ay, 18, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 75, 75, 0.4)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Asset icon square
        ctx.fillStyle = '#111A2B';
        ctx.fillRect(ax - 10, ay - 10, 20, 20);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(ax - 10, ay - 10, 20, 20);

        ctx.fillStyle = color;
        ctx.font = 'bold 10px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ast.type.slice(0, 1).toUpperCase(), ax, ay);

        // Submergence timer tag
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '9px JetBrains Mono';
        ctx.fillText(`${ast.timeToSubmergeMins}m submerge`, ax, ay - 15);
      });
    }

    // LAYER: ESP32 IoT Nodes
    if (layers.iot) {
      iotNodes.forEach((node) => {
        const nx = (node.coords.x / 1000) * width;
        const ny = (node.coords.y / 1000) * height;

        const isAlert = node.status === 'alert';
        const nodeColor = isAlert ? '#FF4B4B' : '#00D4FF';

        // Pulsing radar blip
        ctx.beginPath();
        ctx.arc(nx, ny, isAlert ? 10 : 8, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nx, ny, 16, 0, Math.PI * 2);
        ctx.strokeStyle = isAlert ? 'rgba(255, 75, 75, 0.5)' : 'rgba(0, 212, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Node ID label
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.fillText(node.id, nx, ny + 17);

        // Rain rate & water level chip
        ctx.fillStyle = '#00D4FF';
        ctx.font = '8px JetBrains Mono';
        ctx.fillText(`${node.rainRateMmHr.toFixed(0)}mm | ${node.drainWaterLevelM.toFixed(1)}m`, nx, ny + 26);
      });
    }

    ctx.restore();
  }, [
    layers,
    nowcastHour,
    scenarioMultiplier,
    timeFactor,
    radarAngle,
    offset,
    scale,
    iotNodes,
    threatAssets,
    shelters,
  ]);

  useEffect(() => {
    drawMap();
  }, [drawMap]);

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        drawMap();
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawMap]);

  // Mouse interaction handlers for Pan & Zoom
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
      return;
    }

    // Inspect hovered node or asset
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Convert mouse coords back to map coordinates
    const width = canvas.width;
    const height = canvas.height;
    const transX = (mouseX - (offset.x + width / 2)) / scale + width / 2;
    const transY = (mouseY - (offset.y + height / 2)) / scale + height / 2;

    // Check hit test for IoT nodes
    let found = false;
    for (const node of iotNodes) {
      const nx = (node.coords.x / 1000) * width;
      const ny = (node.coords.y / 1000) * height;
      const dist = Math.hypot(transX - nx, transY - ny);
      if (dist < 18) {
        setHoveredInfo({
          title: `${node.id}: ${node.name}`,
          subtitle: `Rain: ${node.rainRateMmHr} mm/h | Soil: ${node.soilMoisturePct}% | Drain: ${node.drainWaterLevelM}m`,
          x: mouseX,
          y: mouseY,
          badgeColor: '#00D4FF',
        });
        found = true;
        break;
      }
    }

    if (!found) {
      for (const asset of threatAssets) {
        const ax = (asset.coords.x / 1000) * width;
        const ay = (asset.coords.y / 1000) * height;
        const dist = Math.hypot(transX - ax, transY - ay);
        if (dist < 18) {
          setHoveredInfo({
            title: `${asset.name} (${asset.type})`,
            subtitle: `Depth: ${asset.currentWaterDepthM}m | Submerge: ${asset.timeToSubmergeMins}m | Pumps: ${asset.pumpsDeployed}`,
            x: mouseX,
            y: mouseY,
            badgeColor: asset.status === 'critical' ? '#FF4B4B' : '#FFB703',
          });
          found = true;
          break;
        }
      }
    }

    if (!found) {
      setHoveredInfo(null);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;
    const transX = (mouseX - (offset.x + width / 2)) / scale + width / 2;
    const transY = (mouseY - (offset.y + height / 2)) / scale + height / 2;

    // Check hit test for IoT nodes
    for (const node of iotNodes) {
      const nx = (node.coords.x / 1000) * width;
      const ny = (node.coords.y / 1000) * height;
      if (Math.hypot(transX - nx, transY - ny) < 22) {
        onSelectNode(node);
        onSelectAsset(null);
        return;
      }
    }

    // Check hit test for threat assets
    for (const asset of threatAssets) {
      const ax = (asset.coords.x / 1000) * width;
      const ay = (asset.coords.y / 1000) * height;
      if (Math.hypot(transX - ax, transY - ay) < 22) {
        onSelectAsset(asset);
        onSelectNode(null);
        return;
      }
    }

    // Clicked empty space
    onSelectNode(null);
    onSelectAsset(null);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-xl border border-[#1A2942] bg-[#080E18] shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[520px] md:h-[620px]'
      }`}
    >
      {/* Top Map HUD Bar */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-[#1E304D] bg-[#0B1322]/90 px-3 py-1.5 backdrop-blur-md">
          <div className="h-2 w-2 rounded-full bg-[#00D4FF] animate-pulse" />
          <span className="font-mono-tactical text-xs tracking-wider text-[#94A3B8]">
            GIS CATCHMENT 4B // MITHI RIVER BASIN
          </span>
          <span className="rounded bg-[#00D4FF]/20 px-1.5 py-0.5 text-[10px] font-mono-tactical font-semibold text-[#00D4FF]">
            ZOOM {(scale * 100).toFixed(0)}%
          </span>
        </div>

        {scenario === 'P90' && (
          <div className="flex items-center gap-1.5 rounded-lg border border-[#FF4B4B]/40 bg-[#FF4B4B]/10 px-2.5 py-1 text-xs font-mono-tactical text-[#FF6B6B] backdrop-blur-md">
            <AlertTriangle className="h-3.5 w-3.5 text-[#FF4B4B]" />
            <span>P90 WORST-CASE OVERLAY</span>
          </div>
        )}
      </div>

      {/* Map Interactive Tools (Right Floating Controls) */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => handleZoom(0.2)}
          title="Zoom In"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E304D] bg-[#0F1A2E]/90 text-slate-300 hover:border-[#00D4FF] hover:text-[#00D4FF] transition"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => handleZoom(-0.2)}
          title="Zoom Out"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E304D] bg-[#0F1A2E]/90 text-slate-300 hover:border-[#00D4FF] hover:text-[#00D4FF] transition"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={resetView}
          title="Reset View"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E304D] bg-[#0F1A2E]/90 text-slate-300 hover:border-[#00D4FF] hover:text-[#00D4FF] transition"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E304D] bg-[#0F1A2E]/90 text-slate-300 hover:border-[#00D4FF] hover:text-[#00D4FF] transition"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Bottom Map Legend */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:flex items-center gap-3 rounded-lg border border-[#1A2942] bg-[#0B1322]/90 px-3 py-1.5 text-[11px] font-mono-tactical text-slate-300 backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#00D4FF]" />
          <span>IoT Edge Nodes ({iotNodes.length})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-sm bg-[#FF4B4B]" />
          <span>Critical Submergence (&gt;1.5m)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-sm bg-[#FFB703]" />
          <span>Saturated Slope Risk</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          <span>Safe Shelters</span>
        </div>
      </div>

      {/* Canvas Element */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Hover Tooltip Overlay */}
      {hoveredInfo && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg border border-[#1E304D] bg-[#0B1322]/95 p-2 shadow-xl backdrop-blur-md"
          style={{
            left: `${hoveredInfo.x + 12}px`,
            top: `${hoveredInfo.y - 12}px`,
            maxWidth: '280px',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: hoveredInfo.badgeColor }}
            />
            <p className="font-mono-tactical text-xs font-semibold text-white">
              {hoveredInfo.title}
            </p>
          </div>
          <p className="mt-0.5 font-mono-tactical text-[11px] text-slate-400">
            {hoveredInfo.subtitle}
          </p>
        </div>
      )}

      {/* Click-to-inspect Dialog Card */}
      {(selectedNode || selectedAsset) && (
        <div className="absolute bottom-4 right-4 z-20 w-80 rounded-xl border border-[#00D4FF]/40 bg-[#0F1B2E]/95 p-4 shadow-2xl backdrop-blur-lg">
          {selectedNode && (
            <div>
              <div className="flex items-center justify-between border-b border-[#1A2E4E] pb-2">
                <div>
                  <span className="text-[10px] font-mono-tactical tracking-wider text-[#00D4FF]">
                    ESP32 IOT TELEMETRY NODE
                  </span>
                  <h4 className="font-semibold text-white text-sm">{selectedNode.name}</h4>
                </div>
                <button
                  onClick={() => onSelectNode(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono-tactical">
                <div className="rounded bg-[#16253D] p-2">
                  <span className="text-slate-400 text-[10px]">Rain Rate</span>
                  <p className="text-[#00D4FF] font-bold text-sm">{selectedNode.rainRateMmHr} mm/h</p>
                </div>
                <div className="rounded bg-[#16253D] p-2">
                  <span className="text-slate-400 text-[10px]">Soil Saturation</span>
                  <p className="text-[#FFB703] font-bold text-sm">{selectedNode.soilMoisturePct}%</p>
                </div>
                <div className="rounded bg-[#16253D] p-2">
                  <span className="text-slate-400 text-[10px]">Drain Level</span>
                  <p className="text-[#FF4B4B] font-bold text-sm">
                    {selectedNode.drainWaterLevelM}m / {selectedNode.drainMaxDepthM}m
                  </p>
                </div>
                <div className="rounded bg-[#16253D] p-2">
                  <span className="text-slate-400 text-[10px]">Battery & RSSI</span>
                  <p className="text-emerald-400 font-bold text-sm">
                    {selectedNode.batteryPct}% ({selectedNode.rssiDbm} dBm)
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-400 font-mono-tactical">
                Sector: {selectedNode.sector} | Geo: {selectedNode.lat.toFixed(4)}, {selectedNode.lng.toFixed(4)}
              </p>
            </div>
          )}

          {selectedAsset && (
            <div>
              <div className="flex items-center justify-between border-b border-[#1A2E4E] pb-2">
                <div>
                  <span className="text-[10px] font-mono-tactical tracking-wider text-[#FF4B4B]">
                    CRITICAL INFRASTRUCTURE DEFENSE
                  </span>
                  <h4 className="font-semibold text-white text-sm">{selectedAsset.name}</h4>
                </div>
                <button
                  onClick={() => onSelectAsset(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3 space-y-2 text-xs font-mono-tactical">
                <div className="flex justify-between rounded bg-[#16253D] p-2">
                  <span className="text-slate-400">Current Depth / Breach Point:</span>
                  <span className="text-[#FF4B4B] font-bold">
                    {selectedAsset.currentWaterDepthM}m / {selectedAsset.criticalWaterThresholdM}m
                  </span>
                </div>
                <div className="flex justify-between rounded bg-[#16253D] p-2">
                  <span className="text-slate-400">Time to Submergence:</span>
                  <span className="text-[#FFB703] font-bold">{selectedAsset.timeToSubmergeMins} mins</span>
                </div>
                <div className="flex justify-between rounded bg-[#16253D] p-2">
                  <span className="text-slate-400">Ground Elevation:</span>
                  <span className="text-slate-200">{selectedAsset.elevationM}m MSL</span>
                </div>
                <div className="flex justify-between rounded bg-[#16253D] p-2">
                  <span className="text-slate-400">Defense Deployments:</span>
                  <span className="text-[#00D4FF]">
                    {selectedAsset.pumpsDeployed} Suction Pumps {selectedAsset.barrierActive ? '| Barrier Active' : ''}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
