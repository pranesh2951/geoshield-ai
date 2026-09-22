import React from 'react';
import { Shield, Radio, Activity, Cpu, Server, Code } from 'lucide-react';

interface Props {
  onOpenPythonModal: () => void;
}

export const TacticalHeader: React.FC<Props> = ({ onOpenPythonModal }) => {
  return (
    <header className="bg-gradient-to-r from-[#0A1424] via-[#131E31] to-[#0A1424] border border-[#1E2D4A] border-l-4 border-l-[#00D4FF] rounded-lg p-4 sm:p-5 mb-5 shadow-2xl relative overflow-hidden">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#00D4FF]" />
              <h1 className="text-xl sm:text-2xl font-bold tracking-wider text-white font-['Rajdhani'] uppercase">
                GEOSHIELD-AI
              </h1>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#1C2B42] text-[#00D4FF] border border-[#00D4FF]/30 font-['JetBrains_Mono'] tracking-wide">
              STAGE 1 TACTICAL SIMULATION TWIN
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 font-['JetBrains_Mono']">
              SIH26071 &bull; MoES / IMD
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 tracking-wide">
            MoES / IMD Extreme Inundation & Landslide Nowcasting Operational Center &bull; 1 km Hyper-Local Topographic Grid
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPythonModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#00D4FF]/10 hover:bg-[#00D4FF]/20 border border-[#00D4FF]/40 text-[#00D4FF] text-xs font-semibold font-['JetBrains_Mono'] transition-all shadow-sm cursor-pointer"
            title="Inspect & download turnkey app.py for Streamlit"
          >
            <Code className="w-4 h-4" />
            <span>Python Source (app.py)</span>
          </button>
        </div>
      </div>

      {/* Telemetry pill badges */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3.5 pt-3 border-t border-[#1E2D4A]/70 text-xs font-['JetBrains_Mono']">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0A1322] border border-[#1C2B42] text-[#00D4FF]">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span>MOSDAC / INSAT-3DR: ONLINE</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0A1322] border border-[#1C2B42] text-[#00D4FF]">
          <Activity className="w-3.5 h-3.5" />
          <span>IMD DWR DOPPLER: ACTIVE</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0A1322] border border-emerald-500/30 text-emerald-400">
          <Cpu className="w-3.5 h-3.5" />
          <span>ESP32 MICRO-NODES: 48/48 CONNECTED</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0A1322] border border-emerald-500/30 text-emerald-400">
          <Server className="w-3.5 h-3.5" />
          <span>ConvLSTM NOWCAST: 0-6h RUNNING @ 1km</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0A1322] border border-amber-500/30 text-amber-400">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          <span>MONTE CARLO: 500 ITERATIONS READY</span>
        </div>
      </div>
    </header>
  );
};
