import React from 'react';
import { ScenarioType } from '../types';
import { ShieldAlert, BarChart3, AlertOctagon, CheckCircle2, TrendingUp, Info } from 'lucide-react';

interface MonteCarloViewerProps {
  scenario: ScenarioType;
  onSelectScenario: (s: ScenarioType) => void;
  nowcastHour: number;
}

export const MonteCarloViewer: React.FC<MonteCarloViewerProps> = ({
  scenario,
  onSelectScenario,
  nowcastHour,
}) => {
  // Scenario metrics based on current selected scenario & nowcast time
  const getMetrics = () => {
    switch (scenario) {
      case 'P10':
        return {
          title: 'P10: Best-Case Scenario',
          description: 'High runoff conveyance, unblocked outfalls, localized transient ponding.',
          inundationProb: Math.min(28 + nowcastHour * 6, 45),
          criticalUnderpassRisk: 'LOW / 32% within 1.5h',
          peakBasinDischarge: 1450 + nowcastHour * 180,
          peakRunoffVolMm: 38.5,
          color: '#10B981',
          badgeBg: 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/40',
        };
      case 'P50':
        return {
          title: 'P50: Expected Scenario (IMD Baseline)',
          description: 'Standard hydrological runoff response with 35% siltation factor across storm drains.',
          inundationProb: Math.min(68 + nowcastHour * 5, 88),
          criticalUnderpassRisk: 'MODERATE-HIGH / 76% within 60 mins',
          peakBasinDischarge: 2850 + nowcastHour * 320,
          peakRunoffVolMm: 74.0,
          color: '#FFB703',
          badgeBg: 'bg-[#FFB703]/20 text-[#FFB703] border-[#FFB703]/40',
        };
      case 'P90':
      default:
        return {
          title: 'P90: Worst-Case Scenario (Severe Compound Hazard)',
          description: 'Intense cloudburst + astronomical high-tide sea lock (4.6m) + severe drain obstruction.',
          inundationProb: Math.min(94 + nowcastHour * 1.5, 99.4),
          criticalUnderpassRisk: 'CRITICAL / 94% Probability > 0.8m within 45 mins',
          peakBasinDischarge: 4620 + nowcastHour * 540,
          peakRunoffVolMm: 122.8,
          color: '#FF4B4B',
          badgeBg: 'bg-[#FF4B4B]/20 text-[#FF6B6B] border-[#FF4B4B]/40',
        };
    }
  };

  const current = getMetrics();

  return (
    <div className="rounded-xl border border-[#1A2E4E] bg-[#0E1726] p-4 shadow-lg">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-[#00D4FF]" />
          <div>
            <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
              Uncertainty-Aware Risk & Monte Carlo Scenario Engine
            </h3>
            <p className="text-[11px] font-mono-tactical text-slate-400">
              5,000 Stochastic Ensemble Iterations (Inundation 2D Shallow Water Equations)
            </p>
          </div>
        </div>

        {/* 3 Interactive Scenario Toggle Buttons */}
        <div className="flex items-center gap-1.5 rounded-lg border border-[#1C2C45] bg-[#111C2E] p-1">
          {(['P10', 'P50', 'P90'] as ScenarioType[]).map((sc) => {
            const isSelected = scenario === sc;
            return (
              <button
                key={sc}
                onClick={() => onSelectScenario(sc)}
                className={`rounded-md px-3 py-1.5 text-xs font-mono-tactical font-semibold transition ${
                  isSelected
                    ? sc === 'P90'
                      ? 'bg-[#FF4B4B] text-white shadow-md'
                      : sc === 'P50'
                      ? 'bg-[#FFB703] text-black shadow-md'
                      : 'bg-[#10B981] text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sc}: {sc === 'P10' ? 'Best' : sc === 'P50' ? 'Expected' : 'Worst-Case'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Confidence Risk Banner */}
      <div className={`mt-3 rounded-xl border p-4 ${current.badgeBg}`}>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display-tactical text-base font-bold text-white uppercase tracking-wide">
                {current.title}
              </span>
              <span className="rounded px-2 py-0.5 text-[10px] font-mono-tactical uppercase font-bold border">
                EN ENSEMBLE CONFIDENCE: 92%
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300 font-mono-tactical">
              {current.description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] font-mono-tactical text-slate-300 block">
                INUNDATION PROBABILITY
              </span>
              <span className="font-display-tactical text-2xl font-bold text-white">
                {current.inundationProb.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Probability Metrics Bar */}
        <div className="mt-3.5 space-y-2 font-mono-tactical text-xs">
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>Critical Underpass Inundation Risk:</span>
            <span className="font-bold text-white">{current.criticalUnderpassRisk}</span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#080E18]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${current.inundationProb}%`,
                backgroundColor: current.color,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3 text-slate-300">
            <div className="rounded bg-[#080E18]/60 p-2 border border-[#16253C]">
              <span className="text-[10px] text-slate-400 block">Peak Discharge Q</span>
              <span className="font-bold text-white">{current.peakBasinDischarge} m³/s</span>
            </div>
            <div className="rounded bg-[#080E18]/60 p-2 border border-[#16253C]">
              <span className="text-[10px] text-slate-400 block">Basin Rainfall Volume</span>
              <span className="font-bold text-white">{current.peakRunoffVolMm} mm runoff</span>
            </div>
            <div className="rounded bg-[#080E18]/60 p-2 border border-[#16253C]">
              <span className="text-[10px] text-slate-400 block">Tidal Lock Margin</span>
              <span className="font-bold text-white">4.62m (High Tide Ingress)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
