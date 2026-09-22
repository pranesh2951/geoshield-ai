import React from 'react';
import { IoTNode } from '../types';
import { CloudRain, Radio, Satellite, Cpu, Activity, BatteryCharging, Wifi, AlertTriangle } from 'lucide-react';

interface WeatherIntelligenceProps {
  nowcastHour: number;
  iotNodes: IoTNode[];
  onSelectNode: (node: IoTNode) => void;
  selectedNodeId?: string;
}

export const WeatherIntelligence: React.FC<WeatherIntelligenceProps> = ({
  nowcastHour,
  iotNodes,
  onSelectNode,
  selectedNodeId,
}) => {
  // Live dynamic telemetry calculated from nowcastHour
  const baseDbz = 52.8 + Math.min(nowcastHour * 1.8, 8.4);
  const cloudTopTemp = -73.4 - Math.min(nowcastHour * 1.2, 5.0);
  const convLstmNowcastMmHr = Math.round((82.5 + nowcastHour * 9.5) * 10) / 10;
  const wrfGfsMmHr = Math.round((46.0 + nowcastHour * 3.2) * 10) / 10;
  const deltaSurgePct = Math.round(((convLstmNowcastMmHr - wrfGfsMmHr) / wrfGfsMmHr) * 100);

  return (
    <div className="space-y-4">
      {/* Top Telemetry Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Doppler Radar */}
        <div className="rounded-xl border border-[#1A2E4E] bg-[#0E182A] p-3.5 shadow-md">
          <div className="flex items-center justify-between text-xs font-mono-tactical text-slate-400">
            <span className="flex items-center gap-1.5 text-[#00D4FF]">
              <Radio className="h-4 w-4" />
              IMD DOPPLER RADAR
            </span>
            <span className="rounded bg-[#00D4FF]/20 px-1.5 py-0.5 text-[10px] text-[#00D4FF]">
              BAND S
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display-tactical text-2xl font-bold text-white tracking-wide">
              {baseDbz.toFixed(1)}
            </span>
            <span className="font-mono-tactical text-xs text-slate-400">dBZ</span>
            <span className="ml-auto rounded-full bg-[#FF4B4B]/20 px-2 py-0.5 text-[10px] font-mono-tactical font-semibold text-[#FF6B6B]">
              HIGH CONVECTION
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Station: Veravali Radar Tower | Range 120km
          </p>
        </div>

        {/* Card 2: INSAT-3DR Satellite */}
        <div className="rounded-xl border border-[#1A2E4E] bg-[#0E182A] p-3.5 shadow-md">
          <div className="flex items-center justify-between text-xs font-mono-tactical text-slate-400">
            <span className="flex items-center gap-1.5 text-[#38BDF8]">
              <Satellite className="h-4 w-4" />
              INSAT-3DR BRIGHTNESS
            </span>
            <span className="text-[10px] text-slate-400">TIR-1 (10.8 µm)</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display-tactical text-2xl font-bold text-white tracking-wide">
              {cloudTopTemp.toFixed(1)}°C
            </span>
            <span className="ml-auto rounded-full bg-[#A855F7]/20 px-2 py-0.5 text-[10px] font-mono-tactical font-semibold text-[#C084FC]">
              OVERSHOOTING TOP
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Cloud-top altitude: ~14.8 km AGL
          </p>
        </div>

        {/* Card 3: ConvLSTM AI vs NWP Delta */}
        <div className="rounded-xl border border-[#1A2E4E] bg-[#0E182A] p-3.5 shadow-md sm:col-span-2">
          <div className="flex items-center justify-between text-xs font-mono-tactical text-slate-400">
            <span className="flex items-center gap-1.5 text-[#FFB703]">
              <Activity className="h-4 w-4" />
              AI NOWCAST VS NWP CONVECTIVE SURGE DELTA
            </span>
            <span className="rounded bg-[#FFB703]/20 px-2 py-0.5 text-[10px] font-semibold text-[#FFB703]">
              SURGE +{deltaSurgePct}%
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-[#142137] p-2">
              <span className="text-[10px] font-mono-tactical text-slate-400">
                ConvLSTM Spatio-Temporal Nowcast
              </span>
              <p className="font-mono-tactical text-lg font-bold text-[#00D4FF]">
                {convLstmNowcastMmHr} <span className="text-xs text-slate-400">mm/hr</span>
              </p>
            </div>
            <div className="rounded-lg bg-[#142137] p-2">
              <span className="text-[10px] font-mono-tactical text-slate-400">
                WRF / GFS Physics-Based Baseline
              </span>
              <p className="font-mono-tactical text-lg font-bold text-slate-300">
                {wrfGfsMmHr} <span className="text-xs text-slate-400">mm/hr</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edge Micro-Node Telemetry Hub (Simulated ESP32 Fleet) */}
      <div className="rounded-xl border border-[#1A2E4E] bg-[#0E1726] p-4 shadow-lg">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#00D4FF]" />
            <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
              Edge Micro-Node Telemetry Fleet (ESP32 LoRa Mesh)
            </h3>
            <span className="rounded-full bg-[#10B981]/20 px-2 py-0.5 text-[10px] font-mono-tactical text-[#10B981]">
              6/6 SYNCED
            </span>
          </div>
          <span className="text-[11px] font-mono-tactical text-slate-400">
            Real-time Sensor Ingestion Cycle: 5000ms
          </span>
        </div>

        {/* Nodes Grid */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {iotNodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const isAlert = node.status === 'alert';

            return (
              <div
                key={node.id}
                onClick={() => onSelectNode(node)}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  isSelected
                    ? 'border-[#00D4FF] bg-[#12223B]'
                    : isAlert
                    ? 'border-[#FF4B4B]/50 bg-[#161726] hover:border-[#FF4B4B]'
                    : 'border-[#182840] bg-[#101C2E] hover:border-[#22395C]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-2.5 w-2.5 rounded-full ${
                        isAlert ? 'bg-[#FF4B4B] animate-pulse' : 'bg-[#00D4FF]'
                      }`}
                    />
                    <span className="font-mono-tactical text-xs font-bold text-white">
                      {node.id}
                    </span>
                  </div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-mono-tactical uppercase ${
                      isAlert
                        ? 'bg-[#FF4B4B]/20 text-[#FF6B6B]'
                        : 'bg-[#10B981]/20 text-[#10B981]'
                    }`}
                  >
                    {node.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-300 font-medium truncate">
                  {node.name}
                </p>
                <p className="text-[10px] font-mono-tactical text-slate-400">
                  {node.sector}
                </p>

                {/* 3 Telemetry Metrics */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center font-mono-tactical text-[11px]">
                  <div className="rounded bg-[#0C1523] p-1.5">
                    <span className="text-[9px] text-slate-400 block">Rain Rate</span>
                    <span className="text-[#00D4FF] font-semibold">
                      {node.rainRateMmHr.toFixed(1)}
                    </span>
                    <span className="text-[8px] text-slate-500 block">mm/h</span>
                  </div>

                  <div className="rounded bg-[#0C1523] p-1.5">
                    <span className="text-[9px] text-slate-400 block">Soil Sat</span>
                    <span
                      className={`font-semibold ${
                        node.soilMoisturePct > 90 ? 'text-[#FF4B4B]' : 'text-[#FFB703]'
                      }`}
                    >
                      {node.soilMoisturePct.toFixed(1)}%
                    </span>
                    <span className="text-[8px] text-slate-500 block">Capacitive</span>
                  </div>

                  <div className="rounded bg-[#0C1523] p-1.5">
                    <span className="text-[9px] text-slate-400 block">Drain Level</span>
                    <span
                      className={`font-semibold ${
                        node.drainWaterLevelM / node.drainMaxDepthM > 0.8
                          ? 'text-[#FF4B4B]'
                          : 'text-[#38BDF8]'
                      }`}
                    >
                      {node.drainWaterLevelM.toFixed(2)}m
                    </span>
                    <span className="text-[8px] text-slate-500 block">
                      /{node.drainMaxDepthM}m
                    </span>
                  </div>
                </div>

                {/* Battery, Siltation and RSSI */}
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono-tactical text-slate-400 border-t border-[#16253C] pt-1.5">
                  <span className="flex items-center gap-1">
                    <BatteryCharging className="h-3 w-3 text-emerald-400" />
                    {node.batteryPct}%
                  </span>
                  <span>Silt Margin: {node.siltationMarginPct}%</span>
                  <span className="flex items-center gap-1">
                    <Wifi className="h-3 w-3 text-sky-400" />
                    {node.rssiDbm} dBm
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
