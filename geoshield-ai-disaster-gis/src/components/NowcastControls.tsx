import React, { useEffect, useState, useRef } from 'react';
import { MapLayerState } from '../types';
import { Play, Pause, Layers, Radio, Droplets, Mountain, Cpu, Compass, Clock, RotateCcw } from 'lucide-react';

interface NowcastControlsProps {
  layers: MapLayerState;
  onToggleLayer: (key: keyof MapLayerState) => void;
  nowcastHour: number;
  onNowcastChange: (hour: number) => void;
}

export const NowcastControls: React.FC<NowcastControlsProps> = ({
  layers,
  onToggleLayer,
  nowcastHour,
  onNowcastChange,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const nowcastRef = useRef(nowcastHour);
  nowcastRef.current = nowcastHour;

  // Playback timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        const current = nowcastRef.current;
        if (current >= 6) {
          setIsPlaying(false);
          onNowcastChange(6);
        } else {
          const next = Math.round((current + 0.5) * 10) / 10;
          onNowcastChange(next);
        }
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isPlaying, onNowcastChange]);

  const timelineSteps = [0.0, 0.5, 1.0, 2.0, 3.0, 6.0];

  return (
    <div className="rounded-xl border border-[#1A2942] bg-[#0E1726] p-4 shadow-lg">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-mono-tactical text-slate-400 mr-2">
            <Layers className="h-4 w-4 text-[#00D4FF]" />
            <span>GIS LAYERS:</span>
          </div>

          <button
            onClick={() => onToggleLayer('radar')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono-tactical transition ${
              layers.radar
                ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-[#00D4FF]'
                : 'border-[#1E2D44] bg-[#121E31] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>Radar Reflectivity (dBZ)</span>
          </button>

          <button
            onClick={() => onToggleLayer('flood')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono-tactical transition ${
              layers.flood
                ? 'border-[#0088FF] bg-[#0088FF]/15 text-[#60A5FA]'
                : 'border-[#1E2D44] bg-[#121E31] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Flood Inundation Extent</span>
          </button>

          <button
            onClick={() => onToggleLayer('soil')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono-tactical transition ${
              layers.soil
                ? 'border-[#FFB703] bg-[#FFB703]/15 text-[#FFB703]'
                : 'border-[#1E2D44] bg-[#121E31] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mountain className="h-3.5 w-3.5" />
            <span>Soil Vulnerability</span>
          </button>

          <button
            onClick={() => onToggleLayer('iot')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono-tactical transition ${
              layers.iot
                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-[#1E2D44] bg-[#121E31] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>ESP32 IoT Nodes</span>
          </button>

          <button
            onClick={() => onToggleLayer('evac')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-mono-tactical transition ${
              layers.evac
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                : 'border-[#1E2D44] bg-[#121E31] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Safe Evacuation Routes</span>
          </button>
        </div>

        {/* 0–6 Hour Nowcast Timeline Slider */}
        <div className="flex items-center gap-3 bg-[#111C2D] rounded-xl border border-[#1C2C45] px-4 py-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00D4FF] text-[#080E18] font-bold hover:bg-[#33E0FF] transition"
            title={isPlaying ? 'Pause Nowcast' : 'Play Forward Nowcast'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <button
            onClick={() => {
              setIsPlaying(false);
              onNowcastChange(0);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E2D44] bg-[#152338] text-slate-400 hover:text-slate-200"
            title="Reset to Live 0h"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="flex flex-col min-w-[200px] sm:min-w-[260px]">
            <div className="flex items-center justify-between text-xs font-mono-tactical mb-1">
              <span className="flex items-center gap-1 text-[#00D4FF]">
                <Clock className="h-3 w-3" />
                NOWCAST: +{nowcastHour.toFixed(1)} HRS
              </span>
              <span className="text-slate-400">
                {nowcastHour === 0 ? 'LIVE RADAR T0' : `T+${nowcastHour}h PROJECTION`}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="6"
              step="0.5"
              value={nowcastHour}
              onChange={(e) => {
                setIsPlaying(false);
                onNowcastChange(parseFloat(e.target.value));
              }}
              className="w-full accent-[#00D4FF] cursor-pointer h-1.5 bg-[#1B2B44] rounded-lg"
            />

            <div className="flex justify-between text-[10px] font-mono-tactical text-slate-500 mt-1">
              {timelineSteps.map((step) => (
                <button
                  key={step}
                  onClick={() => {
                    setIsPlaying(false);
                    onNowcastChange(step);
                  }}
                  className={`hover:text-[#00D4FF] ${
                    nowcastHour === step ? 'text-[#00D4FF] font-bold' : ''
                  }`}
                >
                  +{step}h
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
