import React, { useState } from 'react';
import { Camera, MapPin, CheckCircle, UploadCloud, AlertCircle } from 'lucide-react';
import { CrowdsourcedReport } from '../types';

interface CrowdsourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (report: CrowdsourcedReport) => void;
}

export const CrowdsourceModal: React.FC<CrowdsourceModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('Sector 4B (Dharavi - Mithi)');
  const [depthCm, setDepthCm] = useState<number>(45);
  const [description, setDescription] = useState('');
  const [isTrapped, setIsTrapped] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReport: CrowdsourcedReport = {
      id: `CROWD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: 'Just now',
      reporterName: name || 'Anonymous Citizen',
      phone: phone || '+91 98XXXXXXXX',
      sector,
      waterDepthCm: depthCm,
      description: description || 'Water entering tenement doorstep, drains overflowing.',
      isTrapped,
      status: 'verified',
    };
    onSubmitReport(newReport);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#00D4FF]/40 bg-[#0C1422] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1A2C46] bg-[#141F32] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Camera className="h-5 w-5 text-[#00D4FF]" />
            <div>
              <h3 className="font-display-tactical text-base font-bold text-white uppercase tracking-wide">
                Report Local Flooding / Inundation
              </h3>
              <p className="text-xs font-mono-tactical text-slate-400">
                MoES-IMD Citizen Telemetry Crowdsourcing Engine
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1C2C45] hover:text-white"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h4 className="font-display-tactical text-lg font-bold text-white uppercase">
              Incident Report Geocoded & Ingested!
            </h4>
            <p className="text-xs font-mono-tactical text-slate-300">
              Your telemetry tag has been forwarded to NDRF Quick Response Team 4 and Municipal Storm Pumping Operations.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono-tactical text-slate-300 block mb-1">
                  Your Name / Citizen Handle
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Patil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#1E304D] bg-[#101B2D] px-3 py-2 text-xs font-mono-tactical text-white placeholder-slate-500 focus:border-[#00D4FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono-tactical text-slate-300 block mb-1">
                  Mobile Number (SMS verification)
                </label>
                <input
                  type="tel"
                  placeholder="+91 98200 XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#1E304D] bg-[#101B2D] px-3 py-2 text-xs font-mono-tactical text-white placeholder-slate-500 focus:border-[#00D4FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono-tactical text-slate-300 block mb-1">
                Affected Catchment Sector
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full rounded-lg border border-[#1E304D] bg-[#101B2D] px-3 py-2 text-xs font-mono-tactical text-white focus:border-[#00D4FF] focus:outline-none"
              >
                <option value="Sector 4B (Dharavi - Mithi)">Sector 4B (Dharavi - Mithi River)</option>
                <option value="Sector 7C (Milan Subway Underpass)">Sector 7C (Milan Subway Underpass)</option>
                <option value="Sector 2B (Kurla Railway Colony)">Sector 2B (Kurla Railway Colony)</option>
                <option value="Sector 2A (Eastern Slope Zone)">Sector 2A (Eastern Slope Zone)</option>
                <option value="Sector 9D (Mahim Coastal Outfall)">Sector 9D (Mahim Coastal Outfall)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-mono-tactical text-slate-300 mb-1">
                <span>Estimated Water Depth</span>
                <span className="text-[#00D4FF] font-bold">
                  {depthCm} cm ({(depthCm / 100).toFixed(2)}m)
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="250"
                step="5"
                value={depthCm}
                onChange={(e) => setDepthCm(parseInt(e.target.value))}
                className="w-full accent-[#00D4FF] cursor-pointer h-2 bg-[#1B2B44] rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono-tactical text-slate-500 mt-1">
                <span>5cm (Ankle)</span>
                <span>50cm (Knee)</span>
                <span>120cm (Waist)</span>
                <span>250cm (Roof)</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono-tactical text-slate-300 block mb-1">
                Field Situation Notes
              </label>
              <textarea
                rows={2}
                placeholder="Describe trapped people, power line faults, stalled vehicles..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-[#1E304D] bg-[#101B2D] px-3 py-2 text-xs font-mono-tactical text-white placeholder-slate-500 focus:border-[#00D4FF] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-[#161726] p-2.5 border border-[#FF4B4B]/30">
              <input
                type="checkbox"
                id="trappedCheck"
                checked={isTrapped}
                onChange={(e) => setIsTrapped(e.target.checked)}
                className="h-4 w-4 rounded accent-[#FF4B4B]"
              />
              <label htmlFor="trappedCheck" className="text-xs font-mono-tactical text-rose-300 cursor-pointer">
                <strong>URGENT:</strong> People are actively trapped or medical evacuation required.
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1A2C46]">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#1E304D] bg-[#101B2D] px-4 py-2 text-xs font-mono-tactical text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#00D4FF] px-4 py-2 text-xs font-mono-tactical font-bold text-[#080E18] hover:bg-[#38E1FF] transition shadow-lg"
              >
                Submit Incident Telemetry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
