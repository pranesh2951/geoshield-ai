import React, { useState } from 'react';
import { ThreatAsset, SafeShelter } from '../types';
import { ShieldCheck, AlertOctagon, Navigation, Building2, Zap, Hospital, Train, Tent, Waves, ChevronRight, Check } from 'lucide-react';
import { formatCountdown } from '../utils/crypto';

interface EvacuationAssetDefenseProps {
  threatAssets: ThreatAsset[];
  shelters: SafeShelter[];
  onDeployPump: (assetId: string) => void;
  onToggleBarrier: (assetId: string) => void;
  onSelectAsset: (asset: ThreatAsset) => void;
}

export const EvacuationAssetDefense: React.FC<EvacuationAssetDefenseProps> = ({
  threatAssets,
  shelters,
  onDeployPump,
  onToggleBarrier,
  onSelectAsset,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'assets' | 'shelters' | 'routes'>('assets');

  const getAssetIcon = (type: ThreatAsset['type']) => {
    switch (type) {
      case 'metro':
        return <Train className="h-4 w-4 text-cyan-400" />;
      case 'power':
        return <Zap className="h-4 w-4 text-amber-400" />;
      case 'hospital':
        return <Hospital className="h-4 w-4 text-emerald-400" />;
      case 'slum':
        return <Tent className="h-4 w-4 text-rose-400" />;
      case 'bridge':
        return <Building2 className="h-4 w-4 text-blue-400" />;
      case 'underpass':
      default:
        return <Waves className="h-4 w-4 text-purple-400" />;
    }
  };

  const filteredAssets =
    filterType === 'all'
      ? threatAssets
      : threatAssets.filter((a) => a.type === filterType || (filterType === 'critical' && a.status === 'critical'));

  return (
    <div className="rounded-xl border border-[#1A2E4E] bg-[#0E1726] p-4 shadow-lg">
      {/* Header and Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-[#10B981]" />
          <div>
            <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
              Dynamic Evacuation Router & Critical Asset Defense
            </h3>
            <p className="text-[11px] font-mono-tactical text-slate-400">
              Live Submergence Countdown & Safe Haven Route Pathfinding
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-[#1C2C45] bg-[#111C2E] p-1 text-xs font-mono-tactical">
          <button
            onClick={() => setActiveTab('assets')}
            className={`rounded px-2.5 py-1 font-semibold transition ${
              activeTab === 'assets'
                ? 'bg-[#00D4FF] text-[#080E18]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Threat Registry ({threatAssets.length})
          </button>
          <button
            onClick={() => setActiveTab('shelters')}
            className={`rounded px-2.5 py-1 font-semibold transition ${
              activeTab === 'shelters'
                ? 'bg-[#10B981] text-[#080E18]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Safe Shelters ({shelters.length})
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            className={`rounded px-2.5 py-1 font-semibold transition ${
              activeTab === 'routes'
                ? 'bg-[#FFB703] text-[#080E18]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Impassable Roads
          </button>
        </div>
      </div>

      {/* TAB 1: Critical Infrastructure Threat Registry */}
      {activeTab === 'assets' && (
        <div className="mt-3 space-y-3">
          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tactical">
            <span className="text-slate-400 mr-1">Filter:</span>
            {['all', 'critical', 'underpass', 'metro', 'power', 'hospital', 'slum'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterType(cat)}
                className={`rounded px-2 py-0.5 uppercase transition ${
                  filterType === cat
                    ? 'bg-[#1E304D] text-[#00D4FF] border border-[#00D4FF]/40'
                    : 'bg-[#111A2B] text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            {filteredAssets.map((asset) => {
              const isCritical = asset.status === 'critical';
              return (
                <div
                  key={asset.id}
                  className={`rounded-xl border p-3 transition ${
                    isCritical
                      ? 'border-[#FF4B4B]/40 bg-[#161424]'
                      : 'border-[#1A2E4E] bg-[#101C2E]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2.5">
                      <div className="rounded-lg bg-[#142238] p-2 border border-[#1E3252]">
                        {getAssetIcon(asset.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-white text-xs">{asset.name}</h4>
                          <span
                            className={`rounded px-1.5 py-0.2 text-[9px] font-mono-tactical uppercase font-bold ${
                              isCritical
                                ? 'bg-[#FF4B4B]/20 text-[#FF6B6B]'
                                : 'bg-[#FFB703]/20 text-[#FFB703]'
                            }`}
                          >
                            {asset.status}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono-tactical text-slate-400">
                          {asset.sector} • Elevation: {asset.elevationM}m MSL
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] font-mono-tactical text-slate-400 block">
                        SUBMERGENCE
                      </span>
                      <span
                        className={`font-mono-tactical text-xs font-bold ${
                          asset.timeToSubmergeMins <= 15 ? 'text-[#FF4B4B]' : 'text-[#FFB703]'
                        }`}
                      >
                        {formatCountdown(asset.timeToSubmergeMins)}
                      </span>
                    </div>
                  </div>

                  {/* Water depth status bar */}
                  <div className="mt-2.5 space-y-1">
                    <div className="flex justify-between text-[10px] font-mono-tactical text-slate-400">
                      <span>Water Depth: {asset.currentWaterDepthM.toFixed(2)}m</span>
                      <span>Critical Breach Limit: {asset.criticalWaterThresholdM}m</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#080E18] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min((asset.currentWaterDepthM / 1.5) * 100, 100)}%`,
                          backgroundColor: isCritical ? '#FF4B4B' : '#00D4FF',
                        }}
                      />
                    </div>
                  </div>

                  {/* Defense Action Buttons */}
                  <div className="mt-2.5 flex items-center justify-between border-t border-[#182840] pt-2">
                    <div className="text-[10px] font-mono-tactical text-slate-400">
                      Pumps: <span className="text-[#00D4FF] font-bold">{asset.pumpsDeployed}</span>
                      {asset.barrierActive && (
                        <span className="ml-2 text-emerald-400">• Barrier Deployed</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onDeployPump(asset.id)}
                        className="rounded bg-[#1A2E4E] px-2 py-1 text-[10px] font-mono-tactical font-semibold text-[#00D4FF] hover:bg-[#233D66] transition"
                      >
                        + Deploy Pump
                      </button>
                      <button
                        onClick={() => onToggleBarrier(asset.id)}
                        className={`rounded px-2 py-1 text-[10px] font-mono-tactical font-semibold transition ${
                          asset.barrierActive
                            ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40'
                            : 'bg-[#1A2E4E] text-slate-300 hover:bg-[#233D66]'
                        }`}
                      >
                        {asset.barrierActive ? 'Barrier Active' : 'Raise Barrier'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Open Safe Havens & Shelters */}
      {activeTab === 'shelters' && (
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {shelters.map((shl) => (
            <div
              key={shl.id}
              className="rounded-xl border border-[#10B981]/30 bg-[#0C1E1B] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#10B981]/20 px-2 py-0.5 text-[10px] font-mono-tactical font-bold text-[#10B981]">
                  SAFE HAVEN
                </span>
                <span className="text-xs font-mono-tactical text-slate-400">
                  {shl.distanceKm} km away
                </span>
              </div>

              <h4 className="font-semibold text-white text-sm">{shl.name}</h4>
              <p className="text-[11px] font-mono-tactical text-slate-300">
                Ground Elevation: <span className="text-[#10B981] font-bold">+{shl.elevationM}m MSL</span> (Above Maximum Flood Stage)
              </p>

              <div className="space-y-1 font-mono-tactical text-[11px]">
                <div className="flex justify-between text-slate-400">
                  <span>Occupancy</span>
                  <span>
                    {shl.capacityCurrent} / {shl.capacityMax} beds
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#080E18] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#10B981]"
                    style={{
                      width: `${(shl.capacityCurrent / shl.capacityMax) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#13302A] pt-2 text-[10px] font-mono-tactical text-slate-300">
                <span>{shl.hasMedicalPost ? '✓ Medical Unit Active' : 'Standard Relief Shelter'}</span>
                <span className="text-[#10B981] font-bold">OPEN 24x7</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Impassable Road Corridors */}
      {activeTab === 'routes' && (
        <div className="mt-3 space-y-2 text-xs font-mono-tactical">
          <div className="rounded-lg border border-[#FF4B4B]/30 bg-[#1A1218] p-3">
            <div className="flex items-center gap-2 text-[#FF6B6B] font-bold">
              <AlertOctagon className="h-4 w-4" />
              <span>Milan Subway Low-Lying Underpass Corridor</span>
            </div>
            <p className="mt-1 text-slate-300 text-[11px]">
              Water depth 1.45m (&gt;0.3m threshold). Marked with red crosshatch on GIS map. Traffic diversion in effect towards SV Road flyover.
            </p>
          </div>

          <div className="rounded-lg border border-[#FF4B4B]/30 bg-[#1A1218] p-3">
            <div className="flex items-center gap-2 text-[#FF6B6B] font-bold">
              <AlertOctagon className="h-4 w-4" />
              <span>Mithi River Causeway Rail-Road Culvert</span>
            </div>
            <p className="mt-1 text-slate-300 text-[11px]">
              High runoff discharge 4,200 m³/s. Water velocity 3.4 m/s. Road impassable for light and medium vehicles.
            </p>
          </div>

          <div className="rounded-lg border border-[#10B981]/30 bg-[#0C1E1B] p-3">
            <div className="flex items-center gap-2 text-[#10B981] font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>Recommended Safe Evacuation Corridor: BKC Elevated Skyway & Western Highway Flyover</span>
            </div>
            <p className="mt-1 text-slate-300 text-[11px]">
              Clear of flood contours. Illuminated emergency markers deployed for civilian guidance.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
