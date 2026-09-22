import React, { useState } from 'react';
import { RoleType, RescueTicket, CrowdsourcedReport } from '../types';
import {
  LifeBuoy,
  Anchor,
  Users,
  AlertTriangle,
  Siren,
  PhoneCall,
  Camera,
  MapPin,
  CheckCircle,
  Truck,
  ArrowRight,
  ShieldAlert,
  Send,
  Sliders,
  Volume2,
} from 'lucide-react';
import { playEmergencySiren } from '../utils/audio';

interface RbacActionCenterProps {
  currentRole: RoleType;
  rescueTickets: RescueTicket[];
  onDispatchTicket: (ticketId: string) => void;
  onDeployBoat: (unitName: string) => void;
  onOpenCrowdsourceModal: () => void;
  onTriggerCapModal: () => void;
}

export const RbacActionCenter: React.FC<RbacActionCenterProps> = ({
  currentRole,
  rescueTickets,
  onDispatchTicket,
  onDeployBoat,
  onOpenCrowdsourceModal,
  onTriggerCapModal,
}) => {
  // Municipal command state
  const [pumpsActive, setPumpsActive] = useState<number>(8);
  const [underpassBarriersClosed, setUnderpassBarriersClosed] = useState<boolean>(true);
  const [vmsDiversionActive, setVmsDiversionActive] = useState<boolean>(true);

  // Citizen view language toggle
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  // NDRF boat units
  const [boatUnits, setBoatUnits] = useState([
    { id: 'B-01', name: 'Zodiac Raft Alpha-1', sector: 'Sector 4B (Dharavi Inundation)', status: 'Deployed', personnel: 6 },
    { id: 'B-02', name: 'Zodiac Raft Alpha-2', sector: 'Sector 7C (Milan Subway)', status: 'Deployed', personnel: 6 },
    { id: 'B-03', name: 'Inflatable Rescue Craft Beta-1', sector: 'Sector 2B (Kurla Sump)', status: 'Standby', personnel: 4 },
  ]);

  const handleDeployStandbyBoat = (id: string) => {
    setBoatUnits((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Deployed' } : b))
    );
  };

  return (
    <div className="rounded-xl border border-[#1A2E4E] bg-[#0E1726] p-4 shadow-lg">
      {/* ROLE 1: NDRF / SDRF Operational Command View */}
      {currentRole === 'ndrf_sdrf' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
            <div className="flex items-center gap-2">
              <Anchor className="h-5 w-5 text-[#00D4FF]" />
              <div>
                <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
                  NDRF / SDRF Tactical Disaster Response Center
                </h3>
                <p className="text-[11px] font-mono-tactical text-slate-400">
                  Battalion 5 Command Post • Quick Response Maritime & Urban Water Rescue
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onTriggerCapModal}
                className="flex items-center gap-1.5 rounded-lg bg-[#FF4B4B] px-3 py-1.5 text-xs font-mono-tactical font-bold text-white hover:bg-[#E03B3B] transition"
              >
                <Siren className="h-3.5 w-3.5 animate-pulse" />
                <span>GENERATE CAP ALERT</span>
              </button>
            </div>
          </div>

          {/* Personnel Muster & Rescue Asset Tracker */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono-tactical text-xs">
            <div className="rounded-lg bg-[#111D30] p-3 border border-[#1C2F4D]">
              <span className="text-[10px] text-slate-400 block">Personnel Mustered</span>
              <p className="font-display-tactical text-xl font-bold text-emerald-400">340 Units</p>
              <span className="text-[10px] text-slate-500">100% On-Duty Staging</span>
            </div>

            <div className="rounded-lg bg-[#111D30] p-3 border border-[#1C2F4D]">
              <span className="text-[10px] text-slate-400 block">Active Life Rafts</span>
              <p className="font-display-tactical text-xl font-bold text-[#00D4FF]">
                {boatUnits.filter((b) => b.status === 'Deployed').length} / {boatUnits.length} Deployed
              </p>
              <span className="text-[10px] text-slate-500">OBM Motors Operational</span>
            </div>

            <div className="rounded-lg bg-[#111D30] p-3 border border-[#1C2F4D]">
              <span className="text-[10px] text-slate-400 block">Civilians Rescued</span>
              <p className="font-display-tactical text-xl font-bold text-[#FFB703]">142 Evacuated</p>
              <span className="text-[10px] text-slate-500">Last 90 minutes</span>
            </div>

            <div className="rounded-lg bg-[#111D30] p-3 border border-[#1C2F4D]">
              <span className="text-[10px] text-slate-400 block">Urgent Incident Tickets</span>
              <p className="font-display-tactical text-xl font-bold text-[#FF4B4B]">
                {rescueTickets.filter((t) => t.status === 'pending').length} Pending
              </p>
              <span className="text-[10px] text-slate-500">Triage Priority Red</span>
            </div>
          </div>

          {/* Rescue Incident Tickets Queue */}
          <div>
            <h4 className="font-display-tactical text-xs font-bold uppercase text-white mb-2 tracking-wide flex items-center gap-1.5">
              <LifeBuoy className="h-4 w-4 text-[#FF4B4B]" />
              High-Priority Field Rescue Tickets (Triage Red/Amber)
            </h4>

            <div className="space-y-2">
              {rescueTickets.map((tkt) => {
                const isPending = tkt.status === 'pending';
                return (
                  <div
                    key={tkt.id}
                    className="flex flex-col gap-2 rounded-xl border border-[#1C2F4D] bg-[#111B2C] p-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-mono-tactical font-bold uppercase ${
                            tkt.priority === 'red'
                              ? 'bg-[#FF4B4B]/20 text-[#FF6B6B]'
                              : 'bg-[#FFB703]/20 text-[#FFB703]'
                          }`}
                        >
                          {tkt.priority} Alert
                        </span>
                        <span className="font-mono-tactical text-xs text-white font-bold">
                          {tkt.id}: {tkt.locationName}
                        </span>
                        <span className="text-[10px] font-mono-tactical text-slate-400">
                          ({tkt.victimCount} victims)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300 font-mono-tactical">
                        {tkt.situation}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono-tactical">
                        Logged: {tkt.timestamp} | Sector: {tkt.sector}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isPending ? (
                        <button
                          onClick={() => onDispatchTicket(tkt.id)}
                          className="flex items-center gap-1.5 rounded-lg bg-[#00D4FF] px-3 py-1.5 text-xs font-mono-tactical font-bold text-[#080E18] hover:bg-[#38E1FF] transition"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Dispatch Boat Team</span>
                        </button>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-mono-tactical text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                          <CheckCircle className="h-3.5 w-3.5" />
                          {tkt.assignedUnit || 'Team Dispatched'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Boat Deployment Staging Roster */}
          <div className="border-t border-[#1C2F4D] pt-3">
            <h4 className="font-display-tactical text-xs font-bold uppercase text-white mb-2 tracking-wide">
              Life-Raft & Zodiac Boat Deployment Staging Areas
            </h4>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {boatUnits.map((boat) => (
                <div key={boat.id} className="rounded-lg bg-[#121E31] p-2.5 border border-[#1B2D47] text-xs font-mono-tactical">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{boat.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                        boat.status === 'Deployed'
                          ? 'bg-[#00D4FF]/20 text-[#00D4FF]'
                          : 'bg-[#FFB703]/20 text-[#FFB703]'
                      }`}
                    >
                      {boat.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{boat.sector}</p>
                  <div className="mt-2 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Crew: {boat.personnel} swimmers</span>
                    {boat.status === 'Standby' && (
                      <button
                        onClick={() => handleDeployStandbyBoat(boat.id)}
                        className="rounded bg-[#00D4FF] px-2 py-0.5 text-[#080E18] font-bold"
                      >
                        Deploy Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROLE 2: Municipal / Traffic Police Operational View */}
      {currentRole === 'municipal_police' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-[#FFB703]" />
              <div>
                <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
                  Municipal Corporation & Traffic Police Command Console
                </h3>
                <p className="text-[11px] font-mono-tactical text-slate-400">
                  Storm-Water Pumping Stations • Underpass Telemetry Gates • VMS Highway Diversions
                </p>
              </div>
            </div>

            <button
              onClick={() => playEmergencySiren()}
              className="flex items-center gap-1.5 rounded-lg border border-[#FF4B4B] bg-[#FF4B4B]/20 px-3 py-1.5 text-xs font-mono-tactical text-[#FF6B6B] hover:bg-[#FF4B4B]/30 transition"
              title="Test Tactical Audio Alert"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>TEST ALARM SIREN</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Control 1: Automated Suction Pumps */}
            <div className="rounded-xl border border-[#1E304D] bg-[#101B2D] p-3.5">
              <span className="text-[10px] font-mono-tactical text-slate-400 block uppercase">
                Storm-Water Dewatering Fleet
              </span>
              <p className="mt-1 font-display-tactical text-xl font-bold text-[#00D4FF]">
                {pumpsActive} High-Cap Pumps Active
              </p>
              <p className="text-[11px] font-mono-tactical text-slate-300 mt-1">
                Total Discharge: {(pumpsActive * 5000).toLocaleString()} Gallons/Min
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setPumpsActive((p) => p + 2)}
                  className="rounded bg-[#1A2E4E] px-2.5 py-1 text-xs font-mono-tactical font-semibold text-[#00D4FF] hover:bg-[#223E68]"
                >
                  + Add 2 Pumps
                </button>
                <button
                  onClick={() => setPumpsActive((p) => Math.max(0, p - 1))}
                  className="rounded bg-[#1A2E4E] px-2.5 py-1 text-xs font-mono-tactical text-slate-400 hover:text-white"
                >
                  - Throttle
                </button>
              </div>
            </div>

            {/* Control 2: Underpass Barrier Closure Orders */}
            <div className="rounded-xl border border-[#1E304D] bg-[#101B2D] p-3.5">
              <span className="text-[10px] font-mono-tactical text-slate-400 block uppercase">
                Hydraulic Underpass Barriers
              </span>
              <p
                className={`mt-1 font-display-tactical text-xl font-bold ${
                  underpassBarriersClosed ? 'text-[#FF4B4B]' : 'text-emerald-400'
                }`}
              >
                {underpassBarriersClosed ? 'BARRIERS DEPLOYED (CLOSED)' : 'BARRIERS OPEN'}
              </p>
              <p className="text-[11px] font-mono-tactical text-slate-300 mt-1">
                Milan Subway & SCLR Underpass water depth &gt;0.8m
              </p>
              <div className="mt-3">
                <button
                  onClick={() => setUnderpassBarriersClosed(!underpassBarriersClosed)}
                  className={`w-full rounded px-3 py-1.5 text-xs font-mono-tactical font-bold transition ${
                    underpassBarriersClosed
                      ? 'bg-rose-950 text-rose-300 border border-rose-500/50 hover:bg-rose-900'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  {underpassBarriersClosed ? 'Release & Re-Open Barriers' : 'ACTIVATE HYDRAULIC CLOSURE'}
                </button>
              </div>
            </div>

            {/* Control 3: VMS Traffic Diversion Broadcast */}
            <div className="rounded-xl border border-[#1E304D] bg-[#101B2D] p-3.5">
              <span className="text-[10px] font-mono-tactical text-slate-400 block uppercase">
                VMS Digital Signboards & Traffic Push
              </span>
              <p
                className={`mt-1 font-display-tactical text-xl font-bold ${
                  vmsDiversionActive ? 'text-[#FFB703]' : 'text-slate-400'
                }`}
              >
                {vmsDiversionActive ? 'DIVERSION ACTIVE (18 BOARDS)' : 'NORMAL TRAFFIC FLOW'}
              </p>
              <p className="text-[11px] font-mono-tactical text-slate-300 mt-1">
                Routing: Divert all traffic via Western Express Flyover
              </p>
              <div className="mt-3">
                <button
                  onClick={() => setVmsDiversionActive(!vmsDiversionActive)}
                  className="w-full rounded bg-[#1A2E4E] px-3 py-1.5 text-xs font-mono-tactical font-semibold text-[#FFB703] hover:bg-[#223E68]"
                >
                  {vmsDiversionActive ? 'Disable Diversion' : 'Broadcast Diversions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROLE 3: Public / Citizen Safety View */}
      {currentRole === 'citizen' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#1A2C46] pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#00D4FF]" />
              <div>
                <h3 className="font-display-tactical text-sm font-bold tracking-wide text-white uppercase">
                  Citizen Safety & Hyper-Local Disaster Alert Portal
                </h3>
                <p className="text-[11px] font-mono-tactical text-slate-400">
                  MoES-IMD GeoShield Public Early Warning Feed
                </p>
              </div>
            </div>

            {/* English / Hindi Toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-[#1C2C45] bg-[#111C2E] p-1 text-xs font-mono-tactical">
              <button
                onClick={() => setLang('en')}
                className={`rounded px-2.5 py-1 transition ${
                  lang === 'en' ? 'bg-[#00D4FF] text-[#080E18] font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`rounded px-2.5 py-1 transition ${
                  lang === 'hi' ? 'bg-[#00D4FF] text-[#080E18] font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>

          {/* Bilingual Flash Alert Card */}
          <div className="rounded-xl border border-[#FF4B4B]/50 bg-[#1A1218] p-4 text-white">
            <div className="flex items-center gap-2 text-[#FF4B4B] font-bold text-sm font-display-tactical">
              <Siren className="h-4 w-4 animate-pulse" />
              <span>
                {lang === 'en'
                  ? 'CRITICAL FLASH FLOOD ALERT: CATCHMENT ZONE 4B'
                  : 'अत्यधिक बाढ़ चेतावनी: कैचमेंट ज़ोन 4B'}
              </span>
            </div>
            <p className="mt-2 text-xs font-mono-tactical text-slate-200 leading-relaxed">
              {lang === 'en'
                ? 'Extremely heavy rainfall (95 mm/hr) and high tide lock causing dangerous water levels in Mithi basin, Milan subway, and low-lying roads. DO NOT enter underpasses or waterlogged streets. Seek designated elevated shelter immediately.'
                : 'अत्यधिक भारी बारिश (95 मिमी/घंटा) और उच्च ज्वार के कारण मीठी बेसिन, मिलन सबवे और निचले इलाकों में खतरनाक जलभराव हो गया है। सबवे या जलमग्न सड़कों में प्रवेश न करें। तुरंत नजदीकी सुरक्षित शिविर में जाएं।'}
            </p>

            {/* Simple Color-Coded Danger Gauge */}
            <div className="mt-3.5 space-y-1">
              <div className="flex justify-between text-[11px] font-mono-tactical">
                <span className="text-slate-300">
                  {lang === 'en' ? 'Local Danger Index:' : 'स्थानीय खतरा सूचकांक:'}
                </span>
                <span className="font-bold text-[#FF4B4B]">
                  {lang === 'en' ? 'SEVERE / CATASTROPHIC' : 'गंभीर / अत्यधिक खतरा'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 h-2">
                <div className="rounded-full bg-[#10B981]" title="Safe" />
                <div className="rounded-full bg-[#38BDF8]" title="Moderate" />
                <div className="rounded-full bg-[#FFB703]" title="Warning" />
                <div className="rounded-full bg-[#FF4B4B] ring-2 ring-[#FF4B4B] ring-offset-1 ring-offset-[#080E18]" title="Severe" />
              </div>
            </div>
          </div>

          {/* Action Row: Emergency Helplines & Crowdsource Report */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Offline Emergency Helplines */}
            <div className="rounded-xl border border-[#1A2E4E] bg-[#101C2E] p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono-tactical text-slate-300">
                <PhoneCall className="h-4 w-4 text-[#10B981]" />
                <span className="font-bold uppercase">
                  {lang === 'en' ? 'Emergency 24x7 Helplines' : 'आपातकालीन हेल्पलाइन नंबर'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono-tactical">
                <a
                  href="tel:112"
                  className="flex items-center justify-between rounded bg-[#16273E] p-2 hover:bg-[#1E3555] transition text-white"
                >
                  <span>National Emergency</span>
                  <span className="font-bold text-[#00D4FF]">112</span>
                </a>
                <a
                  href="tel:1070"
                  className="flex items-center justify-between rounded bg-[#16273E] p-2 hover:bg-[#1E3555] transition text-white"
                >
                  <span>State Disaster Cell</span>
                  <span className="font-bold text-[#00D4FF]">1070</span>
                </a>
                <a
                  href="tel:1077"
                  className="flex items-center justify-between rounded bg-[#16273E] p-2 hover:bg-[#1E3555] transition text-white"
                >
                  <span>District Control</span>
                  <span className="font-bold text-[#00D4FF]">1077</span>
                </a>
                <a
                  href="tel:108"
                  className="flex items-center justify-between rounded bg-[#16273E] p-2 hover:bg-[#1E3555] transition text-white"
                >
                  <span>Medical Ambulance</span>
                  <span className="font-bold text-[#00D4FF]">108</span>
                </a>
              </div>
            </div>

            {/* Crowdsourced Flood Report Button */}
            <div className="rounded-xl border border-[#00D4FF]/40 bg-[#0F2238] p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono-tactical text-[#00D4FF]">
                  <Camera className="h-4 w-4" />
                  <span className="font-bold uppercase">
                    {lang === 'en' ? 'Crowdsourced Flood Reporting' : 'स्थानीय बाढ़ की सूचना दें'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300 font-mono-tactical">
                  {lang === 'en'
                    ? 'Stranded or spotting submerged roads? Submit real-time water depth and photo geotags directly to NDRF dispatchers.'
                    : 'क्या आप बाढ़ में फंसे हैं? वास्तविक समय में जलस्तर की रिपोर्ट तुरंत NDRF टीम को भेजें।'}
                </p>
              </div>

              <button
                onClick={onOpenCrowdsourceModal}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#00D4FF] py-2 text-xs font-mono-tactical font-bold text-[#080E18] hover:bg-[#33E0FF] transition shadow-md"
              >
                <MapPin className="h-4 w-4" />
                <span>
                  {lang === 'en' ? 'Report Local Flooding Now' : 'जलभराव की रिपोर्ट दर्ज करें'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
