import React from 'react';
import { SimulationParams, CatchmentType, SoilInfiltrationClass } from '../types';
import { Sliders, CloudRain, Wind, Droplets, Mountain, Compass, Zap, ShieldAlert } from 'lucide-react';

interface Props {
  params: SimulationParams;
  onChange: (updated: Partial<SimulationParams>) => void;
  onApplyPreset: (presetName: string) => void;
}

export const SimulationSidebar: React.FC<Props> = ({ params, onChange, onApplyPreset }) => {
  return (
    <aside className="w-full lg:w-80 shrink-0 bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4 sm:p-5 flex flex-col gap-5 text-slate-200">
      <div className="flex items-center gap-2 border-b border-[#1E2D4A] pb-3">
        <Sliders className="w-5 h-5 text-[#00D4FF]" />
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white font-['Rajdhani']">
            Simulation & Nowcast Injector
          </h2>
          <p className="text-[11px] text-slate-400">Coupled Hydro-Topographic Forcing</p>
        </div>
      </div>

      {/* Mission Presets */}
      <div>
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Operational Mission Presets</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          <button
            onClick={() => onApplyPreset('nominal')}
            className="flex items-center gap-2 px-3 py-2 rounded bg-[#131E31] hover:bg-[#1A2840] border border-[#1E2D4A] text-xs font-medium text-slate-200 hover:text-white transition-all text-left cursor-pointer"
          >
            <span>🌦️</span>
            <div>
              <div className="font-semibold text-emerald-400">Nominal Monsoon</div>
              <div className="text-[10px] text-slate-400">35 mm/h &bull; AMC-I 40% &bull; Clear Drains</div>
            </div>
          </button>

          <button
            onClick={() => onApplyPreset('cloudburst')}
            className="flex items-center gap-2 px-3 py-2 rounded bg-[#131E31] hover:bg-[#1A2840] border border-rose-900/40 text-xs font-medium text-slate-200 hover:text-white transition-all text-left cursor-pointer"
          >
            <span>⛈️</span>
            <div>
              <div className="font-semibold text-rose-400">Extreme Cloudburst</div>
              <div className="text-[10px] text-slate-400">140 mm/h &bull; Saturated 92% &bull; 80% Clogged</div>
            </div>
          </button>

          <button
            onClick={() => onApplyPreset('landslide')}
            className="flex items-center gap-2 px-3 py-2 rounded bg-[#131E31] hover:bg-[#1A2840] border border-amber-900/40 text-xs font-medium text-slate-200 hover:text-white transition-all text-left cursor-pointer"
          >
            <span>⛰️</span>
            <div>
              <div className="font-semibold text-amber-400">Hilly Flash Flood & Slip</div>
              <div className="text-[10px] text-slate-400">120 mm/h &bull; 95% Moisture &bull; Steep Slope</div>
            </div>
          </button>
        </div>
      </div>

      {/* Catchment Pilot Selector */}
      <div>
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <Mountain className="w-3.5 h-3.5 text-[#00D4FF]" />
          <span>Catchment Topography Pilot</span>
        </label>
        <select
          value={params.catchmentType}
          onChange={(e) => onChange({ catchmentType: e.target.value as CatchmentType })}
          className="w-full bg-[#131E31] border border-[#1E2D4A] rounded px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-[#00D4FF]"
        >
          <option value="Urban Catchment (Metro River Basin & Undercarriage Lowlands)">
            Urban Basin (River & Metro Underpass)
          </option>
          <option value="Hilly Catchment (Western Ghats Slope & Landslide Corridor)">
            Hilly Slope (Western Ghats Corridor)
          </option>
        </select>
      </div>

      {/* Forecast Horizon */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#00D4FF]" />
            Nowcast Lead Time
          </span>
          <span className="font-bold text-[#00D4FF] font-['JetBrains_Mono']">
            +{params.nowcastHorizon.toFixed(1)} h
          </span>
        </div>
        <div className="flex items-center gap-1 bg-[#131E31] p-1 rounded border border-[#1E2D4A]">
          {[0.5, 1.0, 2.0, 3.0, 4.0, 6.0].map((h) => (
            <button
              key={h}
              onClick={() => onChange({ nowcastHorizon: h })}
              className={`flex-1 py-1 text-[11px] font-['JetBrains_Mono'] font-semibold rounded transition-all cursor-pointer ${
                params.nowcastHorizon === h
                  ? 'bg-[#00D4FF] text-[#080E18] shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              +{h}h
            </button>
          ))}
        </div>
      </div>

      {/* Meteorological Drivers */}
      <div className="border-t border-[#1E2D4A] pt-4 flex flex-col gap-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider">
          <CloudRain className="w-3.5 h-3.5 text-[#00D4FF]" />
          <span>Meteorological Drivers</span>
        </div>

        {/* Peak Intensity */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400">Peak Rainfall Intensity</span>
            <span className="font-bold text-white font-['JetBrains_Mono']">{params.peakIntensity} mm/h</span>
          </div>
          <input
            type="range"
            min={0}
            max={180}
            step={5}
            value={params.peakIntensity}
            onChange={(e) => onChange({ peakIntensity: Number(e.target.value) })}
            className="w-full accent-[#00D4FF] bg-[#1E2D4A] h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-['JetBrains_Mono'] mt-1">
            <span>0 (Dry)</span>
            <span>60 (Heavy)</span>
            <span>180 (Cloudburst)</span>
          </div>
        </div>

        {/* Storm Direction & Speed */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-400">Direction</span>
              <span className="font-semibold text-[#00D4FF] font-['JetBrains_Mono']">{params.stormDirection}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={15}
              value={params.stormDirection}
              onChange={(e) => onChange({ stormDirection: Number(e.target.value) })}
              className="w-full accent-[#00D4FF] bg-[#1E2D4A] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-400">Speed</span>
              <span className="font-semibold text-[#00D4FF] font-['JetBrains_Mono']">{params.stormSpeed} km/h</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={params.stormSpeed}
              onChange={(e) => onChange({ stormSpeed: Number(e.target.value) })}
              className="w-full accent-[#00D4FF] bg-[#1E2D4A] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Hydrological & Substrate Modifiers */}
      <div className="border-t border-[#1E2D4A] pt-4 flex flex-col gap-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider">
          <Droplets className="w-3.5 h-3.5 text-emerald-400" />
          <span>Hydrology & Drainage Substrate</span>
        </div>

        {/* Antecedent Soil Moisture */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400">Soil Saturation (AMC)</span>
            <span className="font-bold text-white font-['JetBrains_Mono']">{params.soilMoisture}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={params.soilMoisture}
            onChange={(e) => onChange({ soilMoisture: Number(e.target.value) })}
            className="w-full accent-emerald-400 bg-[#1E2D4A] h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Soil Class */}
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Infiltration Capacity</label>
          <select
            value={params.soilType}
            onChange={(e) => onChange({ soilType: e.target.value as SoilInfiltrationClass })}
            className="w-full bg-[#131E31] border border-[#1E2D4A] rounded px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none focus:border-[#00D4FF]"
          >
            <option value="Sandy-Loam (High Infiltration: 25 mm/hr)">Sandy-Loam (High: 25 mm/h)</option>
            <option value="Silty-Clay (Moderate Infiltration: 12 mm/hr)">Silty-Clay (Moderate: 12 mm/h)</option>
            <option value="Clayey Soil (Low Infiltration: 4 mm/hr)">Clayey Low-Absorption (4 mm/h)</option>
          </select>
        </div>

        {/* Drainage Clog Factor */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400">Drainage Siltation / Clog</span>
            <span className="font-bold text-amber-400 font-['JetBrains_Mono']">{params.drainageClog}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={params.drainageClog}
            onChange={(e) => onChange({ drainageClog: Number(e.target.value) })}
            className="w-full accent-amber-400 bg-[#1E2D4A] h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      <div className="border-t border-[#1E2D4A] pt-3 text-[10px] text-slate-500 font-['JetBrains_Mono'] flex items-center justify-between">
        <span>Deterministic Core</span>
        <span className="text-emerald-400">1 km Grid &bull; 50x50 cells</span>
      </div>
    </aside>
  );
};
