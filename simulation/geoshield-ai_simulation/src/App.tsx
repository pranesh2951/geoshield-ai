import React, { useState, useMemo } from 'react';
import { SimulationParams } from './types';
import { computeSimulation } from './simulationEngine';
import { TacticalHeader } from './components/TacticalHeader';
import { SimulationSidebar } from './components/SimulationSidebar';
import { MetricCards } from './components/MetricCards';
import { Tab3DTerrain } from './components/Tab3DTerrain';
import { TabRadarNowcast } from './components/TabRadarNowcast';
import { TabMonteCarlo } from './components/TabMonteCarlo';
import { TabEvacuationRouting } from './components/TabEvacuationRouting';
import { TabCapAlertEngine } from './components/TabCapAlertEngine';
import { PythonSourceModal } from './components/PythonSourceModal';
import { Layers, Radio, Target, Navigation, AlertOctagon } from 'lucide-react';

export default function App() {
  const [params, setParams] = useState<SimulationParams>({
    catchmentType: "Urban Catchment (Metro River Basin & Undercarriage Lowlands)",
    nowcastHorizon: 2.0,
    peakIntensity: 65,
    stormDirection: 225,
    stormSpeed: 28,
    soilMoisture: 70,
    soilType: "Clayey Soil (Low Infiltration: 4 mm/hr)",
    drainageClog: 45
  });

  const [activeTab, setActiveTab] = useState<number>(0);
  const [isPythonModalOpen, setIsPythonModalOpen] = useState<boolean>(false);

  const outputs = useMemo(() => {
    return computeSimulation(params);
  }, [params]);

  const handleParamChange = (updated: Partial<SimulationParams>) => {
    setParams(prev => ({ ...prev, ...updated }));
  };

  const handleApplyPreset = (preset: string) => {
    if (preset === 'nominal') {
      setParams({
        catchmentType: "Urban Catchment (Metro River Basin & Undercarriage Lowlands)",
        nowcastHorizon: 1.0,
        peakIntensity: 35,
        stormDirection: 210,
        stormSpeed: 20,
        soilMoisture: 40,
        soilType: "Sandy-Loam (High Infiltration: 25 mm/hr)",
        drainageClog: 10
      });
    } else if (preset === 'cloudburst') {
      setParams({
        catchmentType: "Urban Catchment (Metro River Basin & Undercarriage Lowlands)",
        nowcastHorizon: 2.0,
        peakIntensity: 145,
        stormDirection: 240,
        stormSpeed: 35,
        soilMoisture: 92,
        soilType: "Clayey Soil (Low Infiltration: 4 mm/hr)",
        drainageClog: 85
      });
    } else if (preset === 'landslide') {
      setParams({
        catchmentType: "Hilly Catchment (Western Ghats Slope & Landslide Corridor)",
        nowcastHorizon: 3.0,
        peakIntensity: 120,
        stormDirection: 270,
        stormSpeed: 30,
        soilMoisture: 95,
        soilType: "Silty-Clay (Moderate Infiltration: 12 mm/hr)",
        drainageClog: 60
      });
    }
  };

  const tabList = [
    { label: "TAB 1: 3D TERRAIN & INUNDATION TWIN", icon: Layers },
    { label: "TAB 2: RADAR NOWCAST & SOIL SVI", icon: Radio },
    { label: "TAB 3: MONTE CARLO RISK & UNCERTAINTY", icon: Target },
    { label: "TAB 4: SAFE EVACUATION ROUTING GRAPH", icon: Navigation },
    { label: "TAB 5: CAP v1.2 & ROLE-BASED DISPATCH", icon: AlertOctagon }
  ];

  return (
    <div className="min-h-screen bg-[#080E18] text-slate-100 p-3 sm:p-5 lg:p-6 font-['Inter',sans-serif]">
      <div className="max-w-[1600px] mx-auto flex flex-col">
        {/* Top Header */}
        <TacticalHeader onOpenPythonModal={() => setIsPythonModalOpen(true)} />

        {/* Vital Metric Cards */}
        <MetricCards
          peakDepth={outputs.peakDepth}
          submergedAreaKm2={outputs.submergedAreaKm2}
          maxDbz={Math.max(...outputs.radarDbz.flat())}
          criticalAreaKm2={outputs.criticalInundationAreaKm2}
          highLandslideCells={outputs.highLandslideCells}
        />

        {/* Main Content Layout with Sidebar */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Sidebar */}
          <SimulationSidebar
            params={params}
            onChange={handleParamChange}
            onApplyPreset={handleApplyPreset}
          />

          {/* Main 5 Tabs Workspace */}
          <main className="flex-1 w-full bg-[#080E18] flex flex-col gap-4">
            {/* Tab Navigation Buttons */}
            <div className="flex flex-wrap gap-1.5 border-b border-[#1E2D4A] pb-2">
              {tabList.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeTab === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveTab(idx)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-t-md text-xs font-semibold font-['Rajdhani'] uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#131E31] text-[#00D4FF] border border-[#1E2D4A] border-b-2 border-b-[#00D4FF]'
                        : 'bg-[#0A1322] text-slate-400 hover:text-slate-200 hover:bg-[#0E1726]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#00D4FF]' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel */}
            <div className="bg-[#131E31]/40 border border-[#1E2D4A] rounded-lg p-4 sm:p-5 shadow-xl">
              {activeTab === 0 && (
                <Tab3DTerrain outputs={outputs} nowcastHorizon={params.nowcastHorizon} />
              )}
              {activeTab === 1 && (
                <TabRadarNowcast outputs={outputs} params={params} />
              )}
              {activeTab === 2 && (
                <TabMonteCarlo mcResult={outputs.mcResult} nowcastHorizon={params.nowcastHorizon} />
              )}
              {activeTab === 3 && (
                <TabEvacuationRouting outputs={outputs} />
              )}
              {activeTab === 4 && (
                <TabCapAlertEngine outputs={outputs} params={params} />
              )}
            </div>
          </main>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-[#1E2D4A] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-['JetBrains_Mono'] gap-2">
          <div>
            Project GeoShield-AI &bull; Ministry of Earth Sciences (MoES) / IMD &bull; SIH Problem Statement ID: SIH26071
          </div>
          <div className="flex items-center gap-3">
            <span>Deterministic Geospatial Model v1.8.4</span>
            <button
              onClick={() => setIsPythonModalOpen(true)}
              className="text-[#00D4FF] hover:underline cursor-pointer"
            >
              Streamlit Source (app.py)
            </button>
          </div>
        </footer>

        {/* Python Source Code Modal */}
        <PythonSourceModal
          isOpen={isPythonModalOpen}
          onClose={() => setIsPythonModalOpen(false)}
        />
      </div>
    </div>
  );
}
