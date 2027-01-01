import React, { useEffect, useRef } from 'react';
import { SimulationOutputs } from '../types';
import { Layers, Activity, AlertOctagon } from 'lucide-react';

interface Props {
  outputs: SimulationOutputs;
  nowcastHorizon: number;
}

export const Tab3DTerrain: React.FC<Props> = ({ outputs, nowcastHorizon }) => {
  const plot3dRef = useRef<HTMLDivElement>(null);
  const plot2dRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const win = window as any;
    if (!win.Plotly) return;

    // 1. Render 3D Surface Plotly Chart
    if (plot3dRef.current) {
      const terrainTrace = {
        type: 'surface',
        z: outputs.Z,
        x: outputs.X,
        y: outputs.Y,
        colorscale: 'Earth',
        showscale: false,
        name: 'Catchment Topography',
        lighting: { ambient: 0.5, diffuse: 0.6, roughness: 0.8, specular: 0.15 }
      };

      const waterTrace = {
        type: 'surface',
        z: outputs.waterSurface,
        x: outputs.X,
        y: outputs.Y,
        colorscale: [
          [0, 'rgba(0, 180, 255, 0.75)'],
          [1, 'rgba(0, 40, 180, 0.95)']
        ],
        name: 'Inundated Water',
        showscale: true,
        colorbar: {
          title: { text: 'Water Elev (m)', font: { color: '#E2E8F0', size: 11 } },
          tickfont: { color: '#E2E8F0', size: 10 },
          x: 1.02,
          len: 0.75
        },
        lighting: { ambient: 0.6, diffuse: 0.8, roughness: 0.3, specular: 0.8 }
      };

      const layout3d = {
        title: {
          text: `3D Topographic Hydraulic Twin (Lead Time: +${nowcastHorizon.toFixed(1)}h)`,
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#080E18',
        font: { color: '#94A3B8', family: 'Inter, sans-serif' },
        scene: {
          xaxis: { title: 'X (m)', backgroundcolor: '#0B1320', gridcolor: '#1E2D4A' },
          yaxis: { title: 'Y (m)', backgroundcolor: '#0B1320', gridcolor: '#1E2D4A' },
          zaxis: { title: 'Elevation (m MSL)', backgroundcolor: '#0B1320', gridcolor: '#1E2D4A' },
          camera: { eye: { x: -1.4, y: -1.4, z: 1.1 } }
        },
        margin: { l: 5, r: 5, t: 35, b: 5 },
        autosize: true
      };

      win.Plotly.react(plot3dRef.current, [terrainTrace, waterTrace], layout3d, {
        responsive: true,
        displayModeBar: false
      });
    }

    // 2. Render 2D Contour Heatmap
    if (plot2dRef.current) {
      const contourTrace = {
        type: 'contour',
        z: outputs.waterDepth,
        x: outputs.X[0],
        y: outputs.Y.map(row => row[0]),
        colorscale: 'Viridis',
        contours: {
          coloring: 'heatmap',
          showlabels: true,
          labelfont: { color: 'white', size: 10 }
        },
        colorbar: {
          title: { text: 'Depth (m)', font: { color: '#E2E8F0', size: 11 } },
          tickfont: { color: '#E2E8F0', size: 10 }
        }
      };

      const layout2d = {
        title: {
          text: '2D Inundation Depth Contour & Hydraulic Flow Accumulation',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'East-West Distance (m)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'North-South Distance (m)', gridcolor: '#1E2D4A' },
        margin: { l: 45, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(plot2dRef.current, [contourTrace], layout2d, {
        responsive: true,
        displayModeBar: false
      });
    }
  }, [outputs, nowcastHorizon]);

  // Asset vulnerability statuses
  const underpassDepth = outputs.waterDepth[32]?.[15] ?? 0;
  const metroDepth = outputs.waterDepth[10]?.[40] ?? 0;
  const slumDepth = outputs.waterDepth[18]?.[35] ?? 0;
  const highwayDepth = outputs.waterDepth[42]?.[22] ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white font-['Rajdhani'] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#00D4FF]" />
            <span>Digital Elevation Model (DEM) & Coupled Hydraulic Inundation Twin</span>
          </h3>
          <p className="text-xs text-slate-400">
            Coupled 2D diffusion-wave runoff model with sink filling and hydraulic drainage feedback at 20m spatial resolution.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3D Surface View */}
        <div className="lg:col-span-8 bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3 min-h-[460px] flex flex-col">
          <div ref={plot3dRef} className="w-full h-[450px]" />
          <div className="text-[11px] text-slate-400 flex items-center justify-between px-2 pt-1 border-t border-[#1E2D4A]/50">
            <span>Left Click + Drag to Rotate 3D &bull; Scroll to Zoom</span>
            <span className="text-[#00D4FF]">Z: Elevation + Water Overlay</span>
          </div>
        </div>

        {/* Analytics & Low-Lying Vulnerability Table */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-[#00D4FF]" />
              <span>Hydraulic Deposition Analytics</span>
            </div>
            <ul className="text-xs text-slate-300 space-y-1.5 font-['JetBrains_Mono']">
              <li className="flex justify-between">
                <span className="text-slate-400">Catchment Domain:</span>
                <span className="font-semibold text-white">1.00 km² (50×50 cells)</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Peak Water Depth:</span>
                <span className="font-semibold text-[#00D4FF]">{outputs.peakDepth.toFixed(2)} m</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Submerged Area:</span>
                <span className="font-semibold text-amber-400">{outputs.submergedAreaKm2.toFixed(2)} km²</span>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Critical Sinks (&gt;0.6m):</span>
                <span className="font-semibold text-rose-400">{outputs.criticalInundationAreaKm2.toFixed(2)} km²</span>
              </li>
            </ul>
          </div>

          <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4 flex-1">
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              <AlertOctagon className="w-4 h-4 text-amber-400" />
              <span>Low-Lying Asset Vulnerability</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-['JetBrains_Mono']">
                <thead>
                  <tr className="border-b border-[#1E2D4A] text-slate-400 text-[10px] uppercase">
                    <th className="pb-1.5">Asset</th>
                    <th className="pb-1.5">Depth</th>
                    <th className="pb-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2D4A]/50 text-slate-200">
                  <tr>
                    <td className="py-2 font-medium">Sector-4 Underpass</td>
                    <td className="py-2 text-[#00D4FF]">{underpassDepth.toFixed(2)}m</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${underpassDepth > 0.35 ? 'bg-rose-950 text-rose-300 border border-rose-700/50' : 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'}`}>
                        {underpassDepth > 0.35 ? 'SUBMERGED' : 'PASSABLE'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 font-medium">Metro South Stn</td>
                    <td className="py-2 text-[#00D4FF]">{metroDepth.toFixed(2)}m</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${metroDepth > 0.25 ? 'bg-amber-950 text-amber-300 border border-amber-700/50' : 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'}`}>
                        {metroDepth > 0.25 ? 'AT RISK' : 'NORMAL'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 font-medium">Slum Lowland Basin</td>
                    <td className="py-2 text-[#00D4FF]">{slumDepth.toFixed(2)}m</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${slumDepth > 0.3 ? 'bg-rose-950 text-rose-300 border border-rose-700/50' : 'bg-amber-950 text-amber-300 border border-amber-700/50'}`}>
                        {slumDepth > 0.3 ? 'EVACUATE' : 'MONITOR'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 font-medium">NH-48 Arterial Link</td>
                    <td className="py-2 text-[#00D4FF]">{highwayDepth.toFixed(2)}m</td>
                    <td className="py-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                        OPEN
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* 2D Contour Map */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
        <div ref={plot2dRef} className="w-full h-[360px]" />
      </div>
    </div>
  );
};
