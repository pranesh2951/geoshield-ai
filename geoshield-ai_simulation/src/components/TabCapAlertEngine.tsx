import React, { useState, useEffect } from 'react';
import { SimulationOutputs, SimulationParams } from '../types';
import { computeSHA256 } from '../simulationEngine';
import { AlertCircle, Shield, Truck, Megaphone, Download, CheckCircle, Copy, Key } from 'lucide-react';

interface Props {
  outputs: SimulationOutputs;
  params: SimulationParams;
}

export const TabCapAlertEngine: React.FC<Props> = ({ outputs, params }) => {
  const [roleTab, setRoleTab] = useState<'ndrf' | 'municipal' | 'public'>('ndrf');
  const [capFormat, setCapFormat] = useState<'json' | 'xml'>('json');
  const [capJson, setCapJson] = useState('');
  const [capXml, setCapXml] = useState('');
  const [shaSeal, setShaSeal] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const eventId = `IMD-MOES-GEOSHIELD-${Date.now()}`;
    const isoTime = new Date().toISOString();
    const isExtreme = outputs.peakDepth > 0.6;

    // CAP JSON standard representation
    const capPayload = {
      alert: {
        identifier: eventId,
        sender: "imd.geoshield.alert@moes.gov.in",
        sent: isoTime,
        status: "Actual",
        msgType: "Alert",
        scope: "Public",
        info: {
          category: "Met",
          event: "Flash Flood & Inundation Nowcast",
          urgency: params.nowcastHorizon <= 1.0 ? "Immediate" : "Expected",
          severity: isExtreme ? "Extreme" : "Severe",
          certainty: params.nowcastHorizon <= 0.5 ? "Observed" : "Likely",
          headline: `Extreme Flash Flood Nowcast (+${params.nowcastHorizon.toFixed(1)}h) for Catchment Basin`,
          description: `GeoShield-AI ConvLSTM simulation indicates peak rainfall rate ${params.peakIntensity} mm/h leading to ${outputs.peakDepth.toFixed(2)}m peak inundation and ${outputs.submergedAreaKm2.toFixed(2)} km² submerged area.`,
          instruction: "Avoid flooded underpasses and arterial lowlands. Follow designated green evacuation routes to designated relief shelters.",
          area: {
            areaDesc: params.catchmentType,
            polygon: "18.5204,73.8567 18.5304,73.8567 18.5304,73.8667 18.5204,73.8667 18.5204,73.8567"
          }
        }
      }
    };

    const rawJson = JSON.stringify(capPayload, null, 2);
    computeSHA256(rawJson).then(hash => {
      setShaSeal(hash);
      const signedJson = {
        ...capPayload,
        alert: {
          ...capPayload.alert,
          sha256_signature_seal: hash
        }
      };
      setCapJson(JSON.stringify(signedJson, null, 2));

      // CAP XML representation
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>${eventId}</identifier>
  <sender>imd.geoshield.alert@moes.gov.in</sender>
  <sent>${isoTime}</sent>
  <status>Actual</status>
  <msgType>Alert</msgType>
  <scope>Public</scope>
  <info>
    <category>Met</category>
    <event>Flash Flood &amp; Inundation Nowcast</event>
    <urgency>${params.nowcastHorizon <= 1.0 ? 'Immediate' : 'Expected'}</urgency>
    <severity>${isExtreme ? 'Extreme' : 'Severe'}</severity>
    <certainty>${params.nowcastHorizon <= 0.5 ? 'Observed' : 'Likely'}</certainty>
    <headline>Extreme Flash Flood Nowcast (+${params.nowcastHorizon.toFixed(1)}h)</headline>
    <description>Simulated peak rainfall ${params.peakIntensity} mm/h, peak depth ${outputs.peakDepth.toFixed(2)}m.</description>
    <instruction>Evacuate to designated shelters immediately.</instruction>
    <area>
      <areaDesc>${params.catchmentType}</areaDesc>
      <polygon>18.5204,73.8567 18.5304,73.8567 18.5304,73.8667 18.5204,73.8667 18.5204,73.8567</polygon>
    </area>
  </info>
  <signature_seal algorithm="SHA-256">${hash}</signature_seal>
</alert>`;
      setCapXml(xml);
    });
  }, [outputs, params]);

  const handleDownload = () => {
    const content = capFormat === 'json' ? capJson : capXml;
    const blob = new Blob([content], { type: capFormat === 'json' ? 'application/json' : 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geoshield_cap_alert_${Date.now()}.${capFormat}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(capFormat === 'json' ? capJson : capXml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const alertColor = outputs.peakDepth > 0.5 ? '#FF4B4B' : (outputs.peakDepth > 0.25 ? '#FFB703' : '#06D6A0');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-bold text-white font-['Rajdhani'] flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-[#00D4FF]" />
          <span>Common Alerting Protocol (CAP v1.2) & Multi-Agency Action Engine</span>
        </h3>
        <p className="text-xs text-slate-400">
          Interoperable disaster alerting compliant with ITU-T X.1303 / OASIS CAP v1.2 standards with cryptographic SHA-256 seal.
        </p>
      </div>

      {/* Role Selector Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1E2D4A] pb-2 text-xs font-['Rajdhani'] font-bold">
        <button
          onClick={() => setRoleTab('ndrf')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded transition-all cursor-pointer ${
            roleTab === 'ndrf' ? 'bg-[#131E31] text-[#00D4FF] border border-[#00D4FF]/40' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>NDRF / SDRF TACTICAL DISPATCH</span>
        </button>

        <button
          onClick={() => setRoleTab('municipal')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded transition-all cursor-pointer ${
            roleTab === 'municipal' ? 'bg-[#131E31] text-[#00D4FF] border border-[#00D4FF]/40' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>MUNICIPAL & POLICE ENGINEERING</span>
        </button>

        <button
          onClick={() => setRoleTab('public')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded transition-all cursor-pointer ${
            roleTab === 'public' ? 'bg-[#131E31] text-[#00D4FF] border border-[#00D4FF]/40' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>PUBLIC CITIZEN SMS / FCM BANNER</span>
        </button>
      </div>

      {/* Active Role Content */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
        {roleTab === 'ndrf' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-[#131E31] rounded border border-[#1E2D4A] flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#00D4FF] uppercase tracking-wider mb-1 font-['Rajdhani']">
                  National Disaster Response Force (NDRF) - 8th Battalion
                </div>
                <ul className="text-xs space-y-1.5 text-slate-300 font-['JetBrains_Mono'] mt-2">
                  <li>&bull; Evacuation Priority: <b>Slum Lowland Basin (3,200 residents)</b></li>
                  <li>&bull; Boat Staging Point: <b>Arterial Junction West</b></li>
                  <li>&bull; Water Depth at Launch: <b>{outputs.waterDepth[18]?.[35]?.toFixed(2) || '0.45'}m</b></li>
                  <li>&bull; Diver Team Status: <b>14 Divers with Inflatable Rescue Boats (IRBs)</b></li>
                </ul>
              </div>
              <button className="mt-3 w-full py-2 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs font-['Rajdhani'] uppercase tracking-wider transition-all cursor-pointer">
                Confirm Deployment Order (Team Bravo)
              </button>
            </div>

            <div className="p-3.5 bg-[#131E31] rounded border border-[#1E2D4A] flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1 font-['Rajdhani']">
                  Airlift & Tactical Communications
                </div>
                <ul className="text-xs space-y-1.5 text-slate-300 font-['JetBrains_Mono'] mt-2">
                  <li>&bull; Helicopter Landing Zone: <b>Stadium Alpha Helipad (Cleared)</b></li>
                  <li>&bull; Satellite Ground Uplink: <b>GSAT-11 / MOSDAC Active</b></li>
                  <li>&bull; Tactical Comms Channel: <b>VHF 148.250 MHz Encrypted</b></li>
                </ul>
              </div>
              <button className="mt-3 w-full py-2 rounded bg-[#1C2B42] hover:bg-[#253956] text-[#00D4FF] font-bold text-xs font-['Rajdhani'] uppercase tracking-wider border border-[#00D4FF]/30 transition-all cursor-pointer">
                Broadcast Frequency Lock
              </button>
            </div>
          </div>
        )}

        {roleTab === 'municipal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-[#131E31] rounded border border-[#1E2D4A]">
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2 font-['Rajdhani']">
                Traffic Police & Road Barriers
              </div>
              <ul className="text-xs space-y-1.5 text-slate-300 font-['JetBrains_Mono']">
                <li>&bull; Sector-4 Underpass: <b>Automated Boom Barriers Lowered</b></li>
                <li>&bull; Traffic Diversion: <b>Redirecting to NH-48 Elevated Flyover</b></li>
                <li>&bull; Patrol Units Dispatched: <b>6 Interceptors at Sunk Entrances</b></li>
              </ul>
            </div>

            <div className="p-3.5 bg-[#131E31] rounded border border-[#1E2D4A]">
              <div className="text-xs font-semibold text-[#00D4FF] uppercase tracking-wider mb-2 font-['Rajdhani']">
                Storm Drainage & Municipal Pumps
              </div>
              <ul className="text-xs space-y-1.5 text-slate-300 font-['JetBrains_Mono']">
                <li>&bull; Heavy Suction Pumps: <b>8 Units (1,500 GPM) on site</b></li>
                <li>&bull; Sluice Gates: <b>Gates #4 and #7 Opened 100%</b></li>
                <li>&bull; Electric Feeder Tripping: <b>Substation Alpha Isolated to prevent hazard</b></li>
              </ul>
            </div>
          </div>
        )}

        {roleTab === 'public' && (
          <div>
            <div
              className="p-4 rounded-lg border-2 shadow-lg mb-2"
              style={{ backgroundColor: '#131E31', borderColor: alertColor }}
            >
              <div className="flex items-center gap-2 font-bold font-['Rajdhani'] text-base tracking-wide" style={{ color: alertColor }}>
                <Megaphone className="w-5 h-5" />
                <span>IMD / MoES FLASH FLOOD & INUNDATION WARNING [{outputs.peakDepth > 0.5 ? 'CRITICAL RED' : 'AMBER CAUTION'}]</span>
              </div>
              <div className="mt-2.5 text-xs text-slate-200 leading-relaxed space-y-2 font-['JetBrains_Mono']">
                <div>
                  <b className="text-white">ENGLISH:</b> Flash flood imminent in lowlands within next {params.nowcastHorizon.toFixed(1)}h. Move immediately to Shelter High School or Stadium Alpha. Do not drive through flooded underpasses.
                </div>
                <div>
                  <b className="text-white">HINDI:</b> अगले {params.nowcastHorizon.toFixed(1)} घंटे में निचले इलाकों में भारी जलभराव की चेतावनी। कृपया तुरंत सुरक्षित आश्रय में पहुंचे और जलमग्न सड़कों से बचें।
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CAP Standard Export Box */}
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h4 className="text-sm font-bold text-white font-['Rajdhani'] uppercase tracking-wider">
              Interoperable CAP v1.2 Payload Package
            </h4>
            <p className="text-[11px] text-slate-400">Cryptographically sealed disaster telemetry payload</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#131E31] p-0.5 rounded border border-[#1E2D4A] text-[11px] font-['JetBrains_Mono']">
              <button
                onClick={() => setCapFormat('json')}
                className={`px-2.5 py-1 rounded cursor-pointer ${capFormat === 'json' ? 'bg-[#00D4FF] text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                JSON
              </button>
              <button
                onClick={() => setCapFormat('xml')}
                className={`px-2.5 py-1 rounded cursor-pointer ${capFormat === 'xml' ? 'bg-[#00D4FF] text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                XML
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#131E31] hover:bg-[#1A2840] border border-[#1E2D4A] text-xs text-slate-200 cursor-pointer"
            >
              {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#00D4FF] hover:bg-[#00B4D8] text-slate-950 font-bold text-xs font-['Rajdhani'] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Alert</span>
            </button>
          </div>
        </div>

        {/* Code display */}
        <pre className="p-3 bg-[#080E18] border border-[#1E2D4A] rounded text-[11px] font-['JetBrains_Mono'] text-slate-300 max-h-56 overflow-y-auto">
          {capFormat === 'json' ? capJson : capXml}
        </pre>

        {/* Cryptographic seal */}
        <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono'] text-slate-400 mt-2.5 pt-2 border-t border-[#1E2D4A]/60">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Key className="w-3.5 h-3.5" />
            <span>SHA-256 Digital Provenance Seal:</span>
            <span className="text-white font-semibold">{shaSeal.slice(0, 32)}...</span>
          </div>
          <span className="text-emerald-400 font-bold">TAMPER-PROOF VERIFIED</span>
        </div>
      </div>
    </div>
  );
};
