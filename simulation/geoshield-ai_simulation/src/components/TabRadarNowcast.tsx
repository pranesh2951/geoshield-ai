import React, { useEffect, useRef, useState } from 'react';
import { SimulationOutputs, SimulationParams } from '../types';
import { Radio, Mountain, Cpu, Search } from 'lucide-react';

interface Props {
  outputs: SimulationOutputs;
  params: SimulationParams;
}

export const TabRadarNowcast: React.FC<Props> = ({ outputs, params }) => {
  const radarRef = useRef<HTMLDivElement>(null);
  const sviRef = useRef<HTMLDivElement>(null);
  const espRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const win = window as any;
    if (!win.Plotly) return;

    // 1. Radar Reflectivity dBZ Heatmap
    if (radarRef.current) {
      const radarColors = [
        [0.0, '#080E18'],
        [0.2, '#04E9E7'],
        [0.4, '#019FF4'],
        [0.6, '#0300F4'],
        [0.75, '#02FD02'],
        [0.85, '#FFFB00'],
        [0.92, '#FF0000'],
        [1.0, '#D800FF']
      ];

      const radarTrace = {
        type: 'heatmap',
        z: outputs.radarDbz,
        x: outputs.X[0],
        y: outputs.Y.map(r => r[0]),
        colorscale: radarColors,
        zmin: 10,
        zmax: 68,
        colorbar: {
          title: { text: 'dBZ', font: { color: '#E2E8F0', size: 11 } },
          tickfont: { color: '#E2E8F0', size: 10 }
        }
      };

      const radAngle = (params.stormDirection * Math.PI) / 180.0;
      const arrowX = 500 + 160 * Math.cos(radAngle);
      const arrowY = 500 + 160 * Math.sin(radAngle);

      const layoutRadar = {
        title: {
          text: `Doppler Radar Reflectivity (dBZ) & Advection (+${params.nowcastHorizon.toFixed(1)}h)`,
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'X (m)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'Y (m)', gridcolor: '#1E2D4A' },
        annotations: [
          {
            x: arrowX,
            y: arrowY,
            ax: 500,
            ay: 500,
            xref: 'x',
            yref: 'y',
            axref: 'x',
            ayref: 'y',
            showarrow: true,
            arrowhead: 3,
            arrowsize: 1.5,
            arrowwidth: 2.5,
            arrowcolor: '#00D4FF',
            text: `Storm: ${params.stormSpeed} km/h @ ${params.stormDirection}°`,
            font: { color: '#00D4FF', size: 11 }
          }
        ],
        margin: { l: 40, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(radarRef.current, [radarTrace], layoutRadar, { responsive: true, displayModeBar: false });
    }

    // 2. Soil Vulnerability & Landslide Factor of Safety (FS)
    if (sviRef.current) {
      const sviTrace = {
        type: 'heatmap',
        z: outputs.FS,
        x: outputs.X[0],
        y: outputs.Y.map(r => r[0]),
        colorscale: [
          [0.0, '#FF4B4B'],   // Critical
          [0.35, '#FF8C00'],  // Unstable
          [0.55, '#FFB703'],  // Marginal
          [0.75, '#90BE6D'],  // Moderate
          [1.0, '#06D6A0']    // Stable
        ],
        zmin: 0.5,
        zmax: 3.0,
        colorbar: {
          title: { text: 'Factor of Safety', font: { color: '#E2E8F0', size: 11 } },
          tickfont: { color: '#E2E8F0', size: 10 }
        }
      };

      const layoutSvi = {
        title: {
          text: 'Slope Factor of Safety (FS) & Geotechnical Liquefaction Risk',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'X (m)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'Y (m)', gridcolor: '#1E2D4A' },
        margin: { l: 40, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(sviRef.current, [sviTrace], layoutSvi, { responsive: true, displayModeBar: false });
    }

    // 3. ESP32 Sensor Scatter Plot
    if (espRef.current) {
      const scatterTrace = {
        type: 'scatter',
        mode: 'markers',
        x: outputs.nodes.map(n => n.x),
        y: outputs.nodes.map(n => n.y),
        text: outputs.nodes.map(
          n => `Node: ${n.id}<br>Rain Rate: ${n.rainRate} mm/h<br>Moisture: ${n.soilMoisture}%<br>Drain Depth: ${n.drainDepth}m<br>Status: ${n.status}`
        ),
        hoverinfo: 'text',
        marker: {
          size: outputs.nodes.map(n => Math.max(8, n.rainRate * 0.2)),
          color: outputs.nodes.map(n => n.drainDepth),
          colorscale: 'Plasma',
          colorbar: {
            title: { text: 'Depth (m)', font: { color: '#E2E8F0', size: 11 } },
            tickfont: { color: '#E2E8F0', size: 10 }
          },
          line: { color: '#FFFFFF', width: 1.5 }
        }
      };

      const layoutEsp = {
        title: {
          text: 'ESP32 Edge Micro-Nodes Live Mesh (48 Sensors Reporting)',
          font: { color: '#CBD5E1', size: 13, family: 'Rajdhani, sans-serif' }
        },
        paper_bgcolor: '#080E18',
        plot_bgcolor: '#0B1320',
        font: { color: '#94A3B8' },
        xaxis: { title: 'X Coordinate (m)', gridcolor: '#1E2D4A' },
        yaxis: { title: 'Y Coordinate (m)', gridcolor: '#1E2D4A' },
        margin: { l: 40, r: 20, t: 35, b: 40 },
        autosize: true
      };

      win.Plotly.react(espRef.current, [scatterTrace], layoutEsp, { responsive: true, displayModeBar: false });
    }
  }, [outputs, params]);

  const filteredNodes = outputs.nodes.filter(
    n => n.id.toLowerCase().includes(searchTerm.toLowerCase()) || n.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-bold text-white font-['Rajdhani'] flex items-center gap-2">
          <Radio className="w-5 h-5 text-[#00D4FF]" />
          <span>Spatio-Temporal Nowcasting (ConvLSTM & U-Net) & Soil Vulnerability</span>
        </h3>
        <p className="text-xs text-slate-400">
          Couples radar-derived reflectivity advection vectors with geotechnical infinite slope safety and 48 ESP32 edge telemetry nodes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Radar Reflectivity */}
        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
          <div ref={radarRef} className="w-full h-[380px]" />
        </div>

        {/* Slope Stability / SVI */}
        <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
          <div ref={sviRef} className="w-full h-[380px]" />
        </div>
      </div>

      {/* ESP32 Edge Sensor Scatter */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-3">
        <div ref={espRef} className="w-full h-[360px]" />
      </div>

      {/* Sensor Table */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>ESP32 Micro-Nodes Field Telemetry Stream (Live Buffer)</span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search Node ID or Status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#131E31] border border-[#1E2D4A] rounded pl-8 pr-3 py-1 text-xs text-white focus:outline-none focus:border-[#00D4FF] w-48 sm:w-60"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-60 overflow-y-auto">
          <table className="w-full text-left text-xs font-['JetBrains_Mono']">
            <thead className="sticky top-0 bg-[#0E1726] border-b border-[#1E2D4A] text-slate-400 text-[10px] uppercase">
              <tr>
                <th className="py-2 px-3">Node ID</th>
                <th className="py-2 px-3">Coordinates (m)</th>
                <th className="py-2 px-3">Rain Rate (mm/h)</th>
                <th className="py-2 px-3">Soil Moisture (%)</th>
                <th className="py-2 px-3">Drain Depth (m)</th>
                <th className="py-2 px-3">Battery</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50 text-slate-200">
              {filteredNodes.slice(0, 15).map(node => (
                <tr key={node.id} className="hover:bg-[#131E31]/60">
                  <td className="py-2 px-3 font-semibold text-[#00D4FF]">{node.id}</td>
                  <td className="py-2 px-3 text-slate-400">({node.x.toFixed(0)}, {node.y.toFixed(0)})</td>
                  <td className="py-2 px-3">{node.rainRate.toFixed(1)}</td>
                  <td className="py-2 px-3">{node.soilMoisture}%</td>
                  <td className="py-2 px-3 font-medium text-white">{node.drainDepth.toFixed(2)}m</td>
                  <td className="py-2 px-3 text-emerald-400">{node.battery}%</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      node.status.includes('ALERT')
                        ? 'bg-rose-950 text-rose-300 border border-rose-700/50'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                    }`}>
                      {node.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
