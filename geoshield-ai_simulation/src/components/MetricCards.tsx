import React from 'react';
import { Waves, Maximize2, Radio, AlertTriangle, Mountain } from 'lucide-react';

interface Props {
  peakDepth: number;
  submergedAreaKm2: number;
  maxDbz: number;
  criticalAreaKm2: number;
  highLandslideCells: number;
}

export const MetricCards: React.FC<Props> = ({
  peakDepth,
  submergedAreaKm2,
  maxDbz,
  criticalAreaKm2,
  highLandslideCells
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
      {/* 1. Peak Flood Depth */}
      <div className="bg-[#131E31] border border-[#1E2D4A] rounded-lg p-3.5 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Peak Flood Depth</span>
          <Waves className="w-4 h-4 text-[#00D4FF]" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-['JetBrains_Mono'] text-white">
          {peakDepth.toFixed(2)} <span className="text-xs font-normal text-slate-400">m</span>
        </div>
        <div className="text-[11px] font-medium font-['JetBrains_Mono'] mt-1">
          {peakDepth > 0.4 ? (
            <span className="text-rose-400">▲ Critical Inundation</span>
          ) : peakDepth > 0.15 ? (
            <span className="text-amber-400">▲ Waterlogging</span>
          ) : (
            <span className="text-emerald-400">● Nominal Dry</span>
          )}
        </div>
      </div>

      {/* 2. Submerged Area */}
      <div className="bg-[#131E31] border border-[#1E2D4A] rounded-lg p-3.5 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Submerged Area</span>
          <Maximize2 className="w-4 h-4 text-[#00D4FF]" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-['JetBrains_Mono'] text-white">
          {submergedAreaKm2.toFixed(2)} <span className="text-xs font-normal text-slate-400">km²</span>
        </div>
        <div className="text-[11px] font-medium font-['JetBrains_Mono'] mt-1 text-slate-400">
          {(submergedAreaKm2 * 100).toFixed(1)}% Catchment Domain
        </div>
      </div>

      {/* 3. Max Radar Reflectivity */}
      <div className="bg-[#131E31] border border-[#1E2D4A] rounded-lg p-3.5 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Radar Reflectivity</span>
          <Radio className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-['JetBrains_Mono'] text-white">
          {maxDbz.toFixed(1)} <span className="text-xs font-normal text-slate-400">dBZ</span>
        </div>
        <div className="text-[11px] font-medium font-['JetBrains_Mono'] mt-1">
          {maxDbz > 52 ? (
            <span className="text-rose-400">⛈️ Extreme Cloudburst</span>
          ) : maxDbz > 38 ? (
            <span className="text-amber-400">🌦️ Heavy Monsoon</span>
          ) : (
            <span className="text-emerald-400">☁️ Moderate Showers</span>
          )}
        </div>
      </div>

      {/* 4. Critical Sinks (>0.6m) */}
      <div className="bg-[#131E31] border border-[#1E2D4A] rounded-lg p-3.5 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Critical Sinks (&gt;0.6m)</span>
          <AlertTriangle className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-['JetBrains_Mono'] text-white">
          {criticalAreaKm2.toFixed(2)} <span className="text-xs font-normal text-slate-400">km²</span>
        </div>
        <div className="text-[11px] font-medium font-['JetBrains_Mono'] mt-1">
          {criticalAreaKm2 > 0 ? (
            <span className="text-rose-400">⚠️ Impassable Roads</span>
          ) : (
            <span className="text-emerald-400">● Routes Passable</span>
          )}
        </div>
      </div>

      {/* 5. Slope Shear Hazard */}
      <div className="bg-[#131E31] border border-[#1E2D4A] rounded-lg p-3.5 shadow-md flex flex-col justify-between col-span-2 sm:col-span-1">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Slope Shear Hazard</span>
          <Mountain className="w-4 h-4 text-rose-400" />
        </div>
        <div className="text-xl sm:text-2xl font-bold font-['JetBrains_Mono'] text-white">
          {highLandslideCells} <span className="text-xs font-normal text-slate-400">cells</span>
        </div>
        <div className="text-[11px] font-medium font-['JetBrains_Mono'] mt-1">
          {highLandslideCells > 30 ? (
            <span className="text-rose-400">⚠️ Critical Slip / Slump</span>
          ) : (
            <span className="text-emerald-400">● Geotechnical Stable</span>
          )}
        </div>
      </div>
    </div>
  );
};
