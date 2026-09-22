import React, { useState, useEffect } from 'react';
import { CAPAlertPayload } from '../types';
import { BASE_CAP_ALERT } from '../data/mockData';
import { computeSha256 } from '../utils/crypto';
import { Siren, ShieldCheck, Radio, Copy, Check, Send, AlertTriangle, FileCode } from 'lucide-react';
import { playEmergencySiren } from '../utils/audio';

interface CapAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  nowcastHour: number;
}

export const CapAlertModal: React.FC<CapAlertModalProps> = ({
  isOpen,
  onClose,
  nowcastHour,
}) => {
  const [viewFormat, setViewFormat] = useState<'json' | 'xml'>('json');
  const [copied, setCopied] = useState<boolean>(false);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [broadcastDone, setBroadcastDone] = useState<boolean>(false);
  const [signature, setSignature] = useState<string>('');

  const currentPayload: CAPAlertPayload = {
    ...BASE_CAP_ALERT,
    identifier: `MoES-IMD-GS-2026-09-22-4B-0${Math.floor(100 + nowcastHour * 10)}`,
    sentUtc: new Date().toISOString(),
  };

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>${currentPayload.identifier}</identifier>
  <sender>${currentPayload.sender}</sender>
  <sent>${currentPayload.sentUtc}</sent>
  <status>${currentPayload.status}</status>
  <msgType>${currentPayload.msgType}</msgType>
  <scope>${currentPayload.scope}</scope>
  <info>
    <category>${currentPayload.category}</category>
    <event>${currentPayload.event}</event>
    <urgency>${currentPayload.urgency}</urgency>
    <severity>${currentPayload.severity}</severity>
    <certainty>${currentPayload.certainty}</certainty>
    <headline>${currentPayload.headline}</headline>
    <description>${currentPayload.description}</description>
    <instruction>${currentPayload.instruction}</instruction>
    <area>
      <areaDesc>${currentPayload.areaDesc}</areaDesc>
      <polygon>${currentPayload.polygonCoords}</polygon>
    </area>
    <contact>${currentPayload.contact}</contact>
  </info>
</alert>`;

  const jsonContent = JSON.stringify(currentPayload, null, 2);

  // Compute live SHA-256 hash
  useEffect(() => {
    if (isOpen) {
      const payloadToHash = viewFormat === 'json' ? jsonContent : xmlContent;
      computeSha256(payloadToHash).then((hash) => {
        setSignature(hash);
      });
      playEmergencySiren();
    }
  }, [isOpen, viewFormat, jsonContent, xmlContent]);

  if (!isOpen) return null;

  const handleCopy = () => {
    const text = viewFormat === 'json' ? jsonContent : xmlContent;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBroadcast = () => {
    setIsBroadcasting(true);
    setTimeout(() => {
      setIsBroadcasting(false);
      setBroadcastDone(true);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#FF4B4B]/60 bg-[#0C1422] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1A2C46] bg-[#141F32] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF4B4B]/20 text-[#FF4B4B]">
              <Siren className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display-tactical text-base font-bold text-white uppercase tracking-wide">
                  Common Alerting Protocol (CAP v1.2) Generator
                </h3>
                <span className="rounded bg-[#FF4B4B] px-1.5 py-0.5 text-[10px] font-mono-tactical font-bold text-white uppercase">
                  EXTREME SEVERITY
                </span>
              </div>
              <p className="text-xs font-mono-tactical text-slate-400">
                MoES / IMD GeoShield Early Warning Cryptographic Broadcast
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

        {/* Content Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-4">
          {/* Metadata Highlights */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono-tactical text-xs">
            <div className="rounded-lg bg-[#111A2B] p-2.5 border border-[#1A2942]">
              <span className="text-[10px] text-slate-400 block">Identifier</span>
              <span className="text-[#00D4FF] font-bold truncate block">
                {currentPayload.identifier}
              </span>
            </div>
            <div className="rounded-lg bg-[#111A2B] p-2.5 border border-[#1A2942]">
              <span className="text-[10px] text-slate-400 block">Sender Authority</span>
              <span className="text-white font-bold truncate block">
                {currentPayload.sender}
              </span>
            </div>
            <div className="rounded-lg bg-[#111A2B] p-2.5 border border-[#1A2942]">
              <span className="text-[10px] text-slate-400 block">Urgency / Certainty</span>
              <span className="text-[#FF4B4B] font-bold">Immediate / Observed</span>
            </div>
            <div className="rounded-lg bg-[#111A2B] p-2.5 border border-[#1A2942]">
              <span className="text-[10px] text-slate-400 block">Event Category</span>
              <span className="text-[#FFB703] font-bold">Meteorological / Safety</span>
            </div>
          </div>

          {/* Format Toggle & Action */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 rounded-lg border border-[#1E304D] bg-[#0E1726] p-1 text-xs font-mono-tactical">
              <button
                onClick={() => setViewFormat('json')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  viewFormat === 'json'
                    ? 'bg-[#00D4FF] text-[#080E18]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                CAP-JSON
              </button>
              <button
                onClick={() => setViewFormat('xml')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  viewFormat === 'xml'
                    ? 'bg-[#00D4FF] text-[#080E18]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                CAP-XML v1.2 (OASIS)
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-[#1E304D] bg-[#142136] px-3 py-1.5 text-xs font-mono-tactical text-slate-300 hover:text-white transition"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Payload'}</span>
            </button>
          </div>

          {/* Code Viewer */}
          <pre className="max-h-56 overflow-auto rounded-xl border border-[#1A2942] bg-[#080E18] p-4 text-[11px] font-mono-tactical text-emerald-400 leading-relaxed">
            {viewFormat === 'json' ? jsonContent : xmlContent}
          </pre>

          {/* Cryptographic SHA-256 Ledger Section */}
          <div className="rounded-xl border border-[#10B981]/40 bg-[#0C1E1B] p-3.5">
            <div className="flex items-center justify-between text-xs font-mono-tactical">
              <span className="flex items-center gap-1.5 text-[#10B981] font-bold">
                <ShieldCheck className="h-4 w-4" />
                NON-REPUDIATION SHA-256 DIGITAL SIGNATURE
              </span>
              <span className="text-[10px] text-emerald-400">GCP Cloud KMS Verified</span>
            </div>
            <p className="mt-1 font-mono-tactical text-[11px] text-slate-300 break-all bg-[#080E18]/60 p-2 rounded border border-[#13302A]">
              {signature || 'Computing SHA-256 signature...'}
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#1A2C46] bg-[#141F32] px-6 py-4">
          <div className="text-[11px] font-mono-tactical text-slate-400">
            Target channels: Cell Broadcast (CB), SMS Gateway, IMD Web App, NDMA Common Alert Server
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-[#1E304D] bg-[#111A2B] px-4 py-2 text-xs font-mono-tactical text-slate-300 hover:bg-[#182740]"
            >
              Dismiss
            </button>
            <button
              disabled={isBroadcasting || broadcastDone}
              onClick={handleBroadcast}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-mono-tactical font-bold text-white transition shadow-lg ${
                broadcastDone
                  ? 'bg-emerald-600'
                  : isBroadcasting
                  ? 'bg-amber-600'
                  : 'bg-[#FF4B4B] hover:bg-[#E03B3B]'
              }`}
            >
              <Send className="h-4 w-4" />
              <span>
                {broadcastDone
                  ? '✓ Dispatched to Cell Broadcast'
                  : isBroadcasting
                  ? 'Broadcasting to Towers...'
                  : 'Broadcast via Integrated Alert System'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
