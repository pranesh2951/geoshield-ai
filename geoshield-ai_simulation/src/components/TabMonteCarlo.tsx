import React, { useEffect, useRef } from 'react';
import { MonteCarloResult } from '../types';
import { Target, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Props {
  mcResult: MonteCarloResult;
  nowcastHorizon: number;
}

export const TabMonteCarlo: React.FC<Props> = ({ mcResult, nowcastHorizon }) => {
  const exceedanceRef = useRef<HTMLDivElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const win = window as any;
    if (!win.Plotly) return;

    // 1. Exceedance Probability Curve (P-X)
    if (exceedanceRef.current) {
      const excTrace = {
        type: 'scatter',
        mode: 'lines',
        x: mcResult.sortedDepths,
        y: mcResult.exceedanceProbs,
        line: { color: '#00D4FF', width: 2.5 },
        name: 'Exceedance Probability'
      };

      const layoutExc = {
        title: {
          text: 'Inundation Depth Exceedance Probability Curve (P-X Curve)',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'Inundation Water Depth (m)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'Probability of Exceedance (%)', gridcolor: '#1E2D4A' },
        shapes: [
          {
            type: 'line',
            x0: 0.5,
            x1: 0.5,
            y0: 0,
            y1: 100,
            line: { color: '#FF4B4B', width: 1.5, dash: 'dash' }
          }
        ],
        annotations: [
          {
            x: 0.5,
            y: 85,
            text: '0.5m Impassable Threshold',
            showarrow: true,
            arrowhead: 2,
            arrowcolor: '#FF4B4B',
            font: { color: '#FF4B4B', size: 10 }
          }
        ],
        margin: { l: 45, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(exceedanceRef.current, [excTrace], layoutExc, { responsive: true, displayModeBar: false });
    }

    // 2. Fan Chart (0 to +6h progression)
    if (fanRef.current) {
      const p90Trace = {
        type: 'scatter',
        mode: 'lines',
        x: mcResult.timeSteps,
        y: mcResult.fanP90,
        line: { color: 'rgba(255, 75, 75, 0.2)', width: 0 },
        showlegend: false
      };

      const p10Trace = {
        type: 'scatter',
        mode: 'lines',
        x: mcResult.timeSteps,
        y: mcResult.fanP10,
        line: { color: 'rgba(0, 212, 255, 0.2)', width: 0 },
        fill: 'tonexty',
        fillcolor: 'rgba(0, 212, 255, 0.18)',
        name: 'P10 - P90 Uncertainty Envelope'
      };

      const p50Trace = {
        type: 'scatter',
        mode: 'lines+markers',
        x: mcResult.timeSteps,
        y: mcResult.fanP50,
        line: { color: '#00D4FF', width: 3 },
        marker: { size: 6, color: '#00D4FF' },
        name: 'P50 Expected Depth'
      };

      const layoutFan = {
        title: {
          text: 'Temporal Fan Chart (0 to +6.0h Uncertainty Envelope)',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'Lead Time Horizon (Hours)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'Water Depth (m)', gridcolor: '#1E2D4A' },
        margin: { l: 45, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(fanRef.current, [p90Trace, p10Trace, p50Trace], layoutFan, { responsive: true, displayModeBar: false });
    }
  }, [mcResult]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-bold text-white font-['Rajdhani'] flex items-center gap-2">
          <Target className="w-5 h-5 text-[#00D4FF]" />
          <span>Uncertainty-Aware Monte Carlo Simulation Engine (N = 500 Iterations)</span>
        </h3>
        <p className="text-xs text-slate-400">
          Quantifies epistemic weather forecast errors, soil heterogeneity, and drainage blockage variances across the 0-6h horizon.
        </p>
      </div>

      {/* Quantile Metric Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3.5 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>P10 Best-Case Flood Depth</span>
          </div>
          <div className="text-2xl font-bold font-['JetBrains_Mono'] text-white">
            {mcResult.p10Depth.toFixed(2)} <span className="text-xs font-normal text-slate-400">m</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-['JetBrains_Mono'] mt-1">
            Area: {mcResult.p10Area.toFixed(2)} km² (Optimistic)
          </div>
        </div>

        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3.5 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#00D4FF]" />
            <span>P50 Expected Median Depth</span>
          </div>
          <div className="text-2xl font-bold font-['JetBrains_Mono'] text-[#00D4FF]">
            {mcResult.p50Depth.toFixed(2)} <span className="text-xs font-normal text-slate-400">m</span>
          </div>
          <div className="text-[11px] text-slate-400 font-['JetBrains_Mono'] mt-1">
            Area: {mcResult.p50Area.toFixed(2)} km² (Expected Baseline)
          </div>
        </div>

        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3.5 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>P90 Worst-Case Extremum</span>
          </div>
          <div className="text-2xl font-bold font-['JetBrains_Mono'] text-rose-400">
            {mcResult.p90Depth.toFixed(2)} <span className="text-xs font-normal text-slate-400">m</span>
          </div>
          <div className="text-[11px] text-rose-400 font-['JetBrains_Mono'] mt-1">
            Area: {mcResult.p90Area.toFixed(2)} km² (Severe Hazard)
          </div>
        </div>
      </div>

      {/* Plots Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
          <div ref={exceedanceRef} className="w-full h-[360px]" />
        </div>

        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
          <div ref={fanRef} className="w-full h-[360px]" />
        </div>
      </div>

      {/* Decision Threshold Callouts */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
          <Target className="w-4 h-4 text-amber-400" />
          <span>Confidence-Aware Emergency Decision Triggers</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-['JetBrains_Mono'] text-slate-300">
          <div className="p-3 bg-[#131E31] rounded border border-[#1E2D4A]">
            <div className="text-amber-400 font-semibold mb-1">
              Sector-4 Underpass Submergence (&gt;0.45m)
            </div>
            <div className="text-white text-lg font-bold">
              {mcResult.probSubmergeSector4.toFixed(1)}% Probability
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Threshold met within +{nowcastHorizon.toFixed(1)}h. Automatic traffic diversion recommended.
            </p>
          </div>

          <div className="p-3 bg-[#131E31] rounded border border-[#1E2D4A]">
            <div className="text-rose-400 font-semibold mb-1">
              Steep Slope Liquefaction Trigger (Debris Flow)
            </div>
            <div className="text-white text-lg font-bold">
              {mcResult.probLandslideTrigger.toFixed(1)}% Probability
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Pore pressure exceeds geotechnical yield. Issue Level-2 Pre-Evacuation Alert.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
