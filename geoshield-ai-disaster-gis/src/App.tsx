import React, { useState, useEffect } from 'react';
import {
  RoleType,
  ScenarioType,
  MapLayerState,
  IoTNode,
  ThreatAsset,
  SafeShelter,
  RescueTicket,
  CrowdsourcedReport,
} from './types';
import {
  INITIAL_IOT_NODES,
  INITIAL_THREAT_ASSETS,
  SAFE_SHELTERS,
  INITIAL_RESCUE_TICKETS,
} from './data/mockData';
import { GisMapCanvas } from './components/GisMapCanvas';
import { NowcastControls } from './components/NowcastControls';
import { WeatherIntelligence } from './components/WeatherIntelligence';
import { MonteCarloViewer } from './components/MonteCarloViewer';
import { EvacuationAssetDefense } from './components/EvacuationAssetDefense';
import { RbacActionCenter } from './components/RbacActionCenter';
import { CapAlertModal } from './components/CapAlertModal';
import { CrowdsourceModal } from './components/CrowdsourceModal';
import { DartFlutterCodeViewer } from './components/DartFlutterCodeViewer';
import { StreamlitCodeViewer } from './components/StreamlitCodeViewer';
import {
  Radio,
  Siren,
  Shield,
  FileCode,
  Volume2,
  VolumeX,
  AlertTriangle,
  Clock,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { playEmergencySiren, stopEmergencySiren } from './utils/audio';

export default function App() {
  // Navigation & Role State
  const [role, setRole] = useState<RoleType>('ndrf_sdrf');
  const [scenario, setScenario] = useState<ScenarioType>('P90');
  const [nowcastHour, setNowcastHour] = useState<number>(0.0);

  // Map Layers
  const [layers, setLayers] = useState<MapLayerState>({
    radar: true,
    flood: true,
    soil: true,
    iot: true,
    evac: true,
    assets: true,
    contours: true,
  });

  // Data states
  const [iotNodes, setIotNodes] = useState<IoTNode[]>(INITIAL_IOT_NODES);
  const [threatAssets, setThreatAssets] = useState<ThreatAsset[]>(INITIAL_THREAT_ASSETS);
  const [shelters] = useState<SafeShelter[]>(SAFE_SHELTERS);
  const [rescueTickets, setRescueTickets] = useState<RescueTicket[]>(INITIAL_RESCUE_TICKETS);

  // Inspected objects
  const [selectedNode, setSelectedNode] = useState<IoTNode | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<ThreatAsset | null>(null);

  // Modals
  const [isCapModalOpen, setIsCapModalOpen] = useState<boolean>(false);
  const [isCrowdsourceOpen, setIsCrowdsourceOpen] = useState<boolean>(false);
  const [isFlutterCodeOpen, setIsFlutterCodeOpen] = useState<boolean>(false);
  const [isStreamlitOpen, setIsStreamlitOpen] = useState<boolean>(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Real-time clock for military GIS SOC
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          timeZone: 'Asia/Kolkata',
        }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Toggle map layers
  const handleToggleLayer = (key: keyof MapLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Deploy pump to asset
  const handleDeployPump = (assetId: string) => {
    setThreatAssets((prev) =>
      prev.map((a) =>
        a.id === assetId
          ? {
              ...a,
              pumpsDeployed: a.pumpsDeployed + 1,
              currentWaterDepthM: Math.max(0.1, a.currentWaterDepthM - 0.15),
              timeToSubmergeMins: a.timeToSubmergeMins + 15,
              status: a.currentWaterDepthM < 0.4 ? 'warning' : a.status,
            }
          : a
      )
    );
  };

  // Toggle flood barrier on asset
  const handleToggleBarrier = (assetId: string) => {
    setThreatAssets((prev) =>
      prev.map((a) =>
        a.id === assetId
          ? {
              ...a,
              barrierActive: !a.barrierActive,
              timeToSubmergeMins: !a.barrierActive ? a.timeToSubmergeMins + 25 : a.timeToSubmergeMins - 25,
            }
          : a
      )
    );
  };

  // Dispatch rescue ticket
  const handleDispatchTicket = (ticketId: string) => {
    setRescueTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'dispatched',
              assignedUnit: 'NDRF Quick Rescue Unit Alpha',
            }
          : t
      )
    );
  };

  // Deploy boat
  const handleDeployBoat = (unitName: string) => {
    // Handled in RBAC
  };

  // Ingest citizen crowdsource report
  const handleCrowdsourceReport = (report: CrowdsourcedReport) => {
    // Add new rescue ticket if trapped
    if (report.isTrapped) {
      const newTicket: RescueTicket = {
        id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
        priority: 'red',
        locationName: `${report.sector} - ${report.reporterName}`,
        sector: report.sector,
        victimCount: 4,
        situation: `${report.description} (Water Depth: ${(report.waterDepthCm / 100).toFixed(2)}m)`,
        status: 'pending',
        timestamp: 'Just now',
        coords: { x: 380, y: 560 },
      };
      setRescueTickets((prev) => [newTicket, ...prev]);
    }
  };

  return (
    <div className="min-h-screen bg-[#080E18] text-slate-100 flex flex-col font-sans selection:bg-[#00D4FF]/30 selection:text-white">
      {/* ========================================================================= */}
      {/* TACTICAL HUD TOPBAR                                                       */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 border-b border-[#1A2E4E] bg-[#0B1322]/95 backdrop-blur-md px-4 py-2.5 shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Logo & Operational ID */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00D4FF]/50 bg-[#00D4FF]/10 text-[#00D4FF] shadow-[0_0_15px_rgba(0,212,255,0.25)]">
              <Shield className="h-5 w-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-display-tactical text-base font-bold tracking-wider text-white">
                  GEOSHIELD<span className="text-[#00D4FF]">-AI</span>
                </span>
                <span className="rounded bg-[#00D4FF]/20 px-1.5 py-0.5 text-[9px] font-mono-tactical font-bold text-[#00D4FF] border border-[#00D4FF]/30">
                  SIH26071
                </span>
                <span className="hidden sm:inline-block rounded bg-[#FF4B4B]/20 px-1.5 py-0.5 text-[9px] font-mono-tactical font-bold text-[#FF6B6B]">
                  LIVE CATCHMENT 4B
                </span>
              </div>
              <p className="text-[10px] font-mono-tactical text-slate-400">
                MoES / IMD Integrated Rainfall Nowcast & Soil Vulnerability System
              </p>
            </div>
          </div>

          {/* Center Tactical Time & Status */}
          <div className="hidden lg:flex items-center gap-4 text-xs font-mono-tactical">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock className="h-3.5 w-3.5 text-[#00D4FF]" />
              <span className="text-white font-bold">{timeStr || 'LIVE FEED'}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 text-[11px] text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>RADAR & IoT MESH ACTIVE</span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {/* RBAC Role Switcher */}
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as RoleType)}
                className="cursor-pointer appearance-none rounded-lg border border-[#1E3555] bg-[#122238] px-3 py-1.5 pr-7 text-xs font-mono-tactical font-semibold text-[#00D4FF] hover:border-[#00D4FF] focus:outline-none transition shadow-sm"
              >
                <option value="ndrf_sdrf">Role: NDRF / SDRF Command</option>
                <option value="municipal_police">Role: Municipal & Traffic Police</option>
                <option value="citizen">Role: Public / Citizen Safety Portal</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3.5 w-3.5 text-[#00D4FF]" />
            </div>

            {/* Emergency Siren Mute Toggle */}
            <button
              onClick={() => {
                if (isMuted) {
                  setIsMuted(false);
                  playEmergencySiren();
                } else {
                  setIsMuted(true);
                  stopEmergencySiren();
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E3555] bg-[#122238] text-slate-300 hover:text-white transition"
              title={isMuted ? 'Unmute Siren Alarm' : 'Mute / Test Siren'}
            >
              {isMuted ? <VolumeX className="h-4 w-4 text-slate-500" /> : <Volume2 className="h-4 w-4 text-[#FFB703]" />}
            </button>

            {/* Streamlit Community Cloud Trigger */}
            <button
              onClick={() => setIsStreamlitOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#FF4B4B]/40 bg-[#FF4B4B]/10 px-2.5 py-1.5 text-xs font-mono-tactical text-[#FF6B6B] hover:bg-[#FF4B4B]/20 transition"
              title="Streamlit Community Cloud Deployment (app.py)"
            >
              <FileCode className="h-3.5 w-3.5 text-[#FF6B6B]" />
              <span>Streamlit app.py</span>
            </button>

            {/* Flutter Code Viewer Modal Trigger */}
            <button
              onClick={() => setIsFlutterCodeOpen(true)}
              className="hidden md:flex items-center gap-1.5 rounded-lg border border-[#00D4FF]/40 bg-[#00D4FF]/10 px-2.5 py-1.5 text-xs font-mono-tactical text-[#00D4FF] hover:bg-[#00D4FF]/20 transition"
              title="View lib/main.dart Flutter application source code"
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>Flutter Source</span>
            </button>

            {/* Trigger CAP v1.2 Protocol Modal */}
            <button
              onClick={() => setIsCapModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#FF4B4B] px-3 py-1.5 text-xs font-mono-tactical font-bold text-white hover:bg-[#E03B3B] transition shadow-md shadow-red-900/30"
            >
              <Siren className="h-3.5 w-3.5 animate-pulse" />
              <span className="hidden sm:inline">CAP v1.2</span>
              <span>BROADCAST</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN OPERATIONAL CONSOLE BODY                                             */}
      {/* ========================================================================= */}
      <main className="mx-auto flex-1 w-full max-w-7xl p-3 sm:p-5 space-y-4">
        {/* MODULE 2: Weather Intelligence & Doppler Telemetry Cards */}
        <WeatherIntelligence
          nowcastHour={nowcastHour}
          iotNodes={iotNodes}
          onSelectNode={(node) => {
            setSelectedNode(node);
            setSelectedAsset(null);
          }}
          selectedNodeId={selectedNode?.id}
        />

        {/* ======================================================================= */}
        {/* GIS MAP & CONTROL CONSOLE (Desktop Split-View / Mobile Stacked)         */}
        {/* ======================================================================= */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT: GIS Map & Nowcast Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            {/* Dynamic Interactive GIS Canvas */}
            <GisMapCanvas
              layers={layers}
              nowcastHour={nowcastHour}
              scenario={scenario}
              iotNodes={iotNodes}
              threatAssets={threatAssets}
              shelters={shelters}
              selectedNode={selectedNode}
              onSelectNode={setSelectedNode}
              selectedAsset={selectedAsset}
              onSelectAsset={setSelectedAsset}
              isFullscreen={isMapFullscreen}
              onToggleFullscreen={() => setIsMapFullscreen(!isMapFullscreen)}
            />

            {/* Nowcast Timeline Scrubber & Layer Toggles */}
            <NowcastControls
              layers={layers}
              onToggleLayer={handleToggleLayer}
              nowcastHour={nowcastHour}
              onNowcastChange={setNowcastHour}
            />
          </div>

          {/* RIGHT: Uncertainty Scenarios & Asset Defense (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* MODULE 3: Uncertainty-Aware Monte Carlo Risk Viewer */}
            <MonteCarloViewer
              scenario={scenario}
              onSelectScenario={setScenario}
              nowcastHour={nowcastHour}
            />

            {/* MODULE 4: Evacuation Router & Asset Defense */}
            <EvacuationAssetDefense
              threatAssets={threatAssets}
              shelters={shelters}
              onDeployPump={handleDeployPump}
              onToggleBarrier={handleToggleBarrier}
              onSelectAsset={(asset) => {
                setSelectedAsset(asset);
                setSelectedNode(null);
              }}
            />
          </div>
        </div>

        {/* ======================================================================= */}
        {/* MODULE 5: MULTI-CHANNEL ROLE-BASED ACTION CENTER (Full Width)           */}
        {/* ======================================================================= */}
        <RbacActionCenter
          currentRole={role}
          rescueTickets={rescueTickets}
          onDispatchTicket={handleDispatchTicket}
          onDeployBoat={handleDeployBoat}
          onOpenCrowdsourceModal={() => setIsCrowdsourceOpen(true)}
          onTriggerCapModal={() => setIsCapModalOpen(true)}
        />
      </main>

      {/* ========================================================================= */}
      {/* FOOTER BAR                                                                */}
      {/* ========================================================================= */}
      <footer className="mt-auto border-t border-[#142338] bg-[#0A111E] px-4 py-3 text-center text-xs font-mono-tactical text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            GeoShield-AI Disaster GIS • MoES / IMD & NDRF Unified Early Warning System
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFlutterCodeOpen(true)}
              className="text-[#00D4FF] hover:underline"
            >
              Export Flutter / Dart Code
            </button>
            <span>•</span>
            <span>SIH26071 Production Release</span>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* MODALS                                                                    */}
      {/* ========================================================================= */}
      <CapAlertModal
        isOpen={isCapModalOpen}
        onClose={() => setIsCapModalOpen(false)}
        nowcastHour={nowcastHour}
      />

      <CrowdsourceModal
        isOpen={isCrowdsourceOpen}
        onClose={() => setIsCrowdsourceOpen(false)}
        onSubmitReport={handleCrowdsourceReport}
      />

      <DartFlutterCodeViewer
        isOpen={isFlutterCodeOpen}
        onClose={() => setIsFlutterCodeOpen(false)}
      />

      <StreamlitCodeViewer
        isOpen={isStreamlitOpen}
        onClose={() => setIsStreamlitOpen(false)}
      />
    </div>
  );
}
