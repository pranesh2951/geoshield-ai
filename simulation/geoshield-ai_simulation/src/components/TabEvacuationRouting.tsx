import React, { useEffect, useRef } from 'react';
import { SimulationOutputs } from '../types';
import { Navigation, ShieldAlert, CheckCircle2, XCircle, Building2 } from 'lucide-react';

interface Props {
  outputs: SimulationOutputs;
}

export const TabEvacuationRouting: React.FC<Props> = ({ outputs }) => {
  const graphPlotRef = useRef<HTMLDivElement>(null);
  const { graphNodes, graphEdges, optimalEvacuationPath } = outputs;

  useEffect(() => {
    const win = window as any;
    if (!win.Plotly) return;

    if (graphPlotRef.current) {
      const traces: any[] = [];

      // 1. Draw road network edges
      for (const edge of graphEdges) {
        const u = graphNodes[edge.u];
        const v = graphNodes[edge.v];
        if (!u || !v) continue;

        traces.push({
          type: 'scatter',
          mode: 'lines',
          x: [u.x, v.x],
          y: [u.y, v.y],
          line: {
            color: edge.passable ? '#06D6A0' : '#FF4B4B',
            width: edge.passable ? 3 : 4,
            dash: edge.passable ? 'solid' : 'dot'
          },
          hoverinfo: 'text',
          text: `Road: ${u.name} ↔ ${v.name}<br>Midpoint Depth: ${edge.depth.toFixed(2)}m<br>Status: ${edge.passable ? 'PASSABLE / SAFE' : 'SUBMERGED (IMPASSABLE)'}`,
          showlegend: false
        });
      }

      // 2. Highlight optimal evacuation path
      if (optimalEvacuationPath.length > 1) {
        const px: (number | null)[] = [];
        const py: (number | null)[] = [];
        for (let i = 0; i < optimalEvacuationPath.length - 1; i++) {
          const u = graphNodes[optimalEvacuationPath[i]];
          const v = graphNodes[optimalEvacuationPath[i + 1]];
          if (u && v) {
            px.push(u.x, v.x, null);
            py.push(u.y, v.y, null);
          }
        }

        traces.push({
          type: 'scatter',
          mode: 'lines',
          x: px,
          y: py,
          line: { color: '#00D4FF', width: 6 },
          name: 'RECOMMENDED SAFE EVACUATION CORRIDOR',
          hoverinfo: 'skip'
        });
      }

      // 3. Draw Nodes
      const nodeKeys = Object.keys(graphNodes);
      const nx = nodeKeys.map(k => graphNodes[k].x);
      const ny = nodeKeys.map(k => graphNodes[k].y);
      const nLabels = nodeKeys.map(k => graphNodes[k].name);
      const nColors = nodeKeys.map(k => {
        const type = graphNodes[k].type;
        if (type.includes('Vulnerable')) return '#FF4B4B';
        if (type.includes('Shelter')) return '#06D6A0';
        if (type.includes('Medical')) return '#00D4FF';
        if (type.includes('Emergency')) return '#FFB703';
        return '#94A3B8';
      });

      traces.push({
        type: 'scatter',
        mode: 'markers+text',
        x: nx,
        y: ny,
        text: nLabels,
        textposition: 'top center',
        textfont: { color: '#FFFFFF', size: 10, family: 'JetBrains Mono' },
        marker: {
          size: 18,
          color: nColors,
          line: { color: '#FFFFFF', width: 2 }
        },
        hoverinfo: 'text',
        name: 'Municipal Assets & Safe Havens'
      });

      const layout = {
        title: {
          text: 'Dynamic Road Accessibility & Dijkstra Safe Evacuation Path',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'X (meters)', gridcolor: '#1E2D4A', range: [100, 950] },
        yaxis: { title: 'Y (meters)', gridcolor: '#1E2D4A', range: [150, 950] },
        margin: { l: 40, r: 20, t: 40, b: 40 },
        autosize: true
      };

      win.Plotly.react(graphPlotRef.current, traces, layout, { responsive: true, displayModeBar: false });
    }
  }, [graphNodes, graphEdges, optimalEvacuationPath]);

  const hasSafePath = optimalEvacuationPath.length > 0;
  const pathNames = optimalEvacuationPath.map(k => graphNodes[k]?.name || k);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-bold text-white font-['Rajdhani'] flex items-center gap-2">
          <Navigation className="w-5 h-5 text-[#00D4FF]" />
          <span>Dynamic Evacuation Routing & Municipal Asset Defense (GIS Network)</span>
        </h3>
        <p className="text-xs text-slate-400">
          Dynamically closes flooded road links (&gt;0.30m) and computes optimal Dijkstra green-corridors from low-lying zones to high-ground shelters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Network Graph */}
        <div className="lg:col-span-8 bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
          <div ref={graphPlotRef} className="w-full h-[460px]" />
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-2 pt-2 border-t border-[#1E2D4A]/50">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> Safe Road
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block"></span> Submerged (&gt;0.3m)
            </span>
            <span className="flex items-center gap-1.5 text-[#00D4FF]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00D4FF] inline-block"></span> Safe Corridor
            </span>
          </div>
        </div>

        {/* Dispatch Advisory Panel & Asset Defense Table */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              <Navigation className="w-4 h-4 text-[#00D4FF]" />
              <span>Evacuation Dispatch Advisory</span>
            </div>

            {hasSafePath ? (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded text-xs font-['JetBrains_Mono']">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Optimal Safe Corridor Identified</span>
                </div>
                <div className="text-slate-200 text-[11px] leading-relaxed">
                  {pathNames.join(' ➔ ')}
                </div>
                <div className="mt-2 text-[10px] text-slate-400 border-t border-emerald-500/20 pt-1.5">
                  Target Destination: <b className="text-white">{pathNames[pathNames.length - 1]}</b>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-rose-950/40 border border-rose-500/30 rounded text-xs font-['JetBrains_Mono']">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold mb-1.5">
                  <XCircle className="w-4 h-4" />
                  <span>All Direct Surface Roads Submerged!</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Surface egress cut off by &gt;0.30m inundation. Deploy NDRF Inflatable Rescue Boats (IRBs) immediately.
                </p>
              </div>
            )}
          </div>

          {/* Infrastructure Defense Status */}
          <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4 flex-1">
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>Municipal Infrastructure Defense Status</span>
            </div>

            <div className="space-y-2 text-xs font-['JetBrains_Mono']">
              <div className="p-2 bg-[#131E31] rounded border border-[#1E2D4A] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Sector-4 Underpass</div>
                  <div className="text-[10px] text-slate-400">Arterial Link Road</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-950 text-rose-300 border border-rose-700/50">
                  CLOSED
                </span>
              </div>

              <div className="p-2 bg-[#131E31] rounded border border-[#1E2D4A] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Metro Station Hub</div>
                  <div className="text-[10px] text-slate-400">Transit Terminal</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-700/50">
                  SANDBAGS ACTIVE
                </span>
              </div>

              <div className="p-2 bg-[#131E31] rounded border border-[#1E2D4A] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Hospital General</div>
                  <div className="text-[10px] text-slate-400">Trauma Care Center</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                  PROTECTED
                </span>
              </div>

              <div className="p-2 bg-[#131E31] rounded border border-[#1E2D4A] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Shelter Stadium Alpha</div>
                  <div className="text-[10px] text-slate-400">Safe Haven (Cap: 4,000)</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                  OPEN & READY
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
