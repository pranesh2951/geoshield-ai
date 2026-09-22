import React, { useState } from 'react';
import { X, Copy, CheckCircle, Download, FileCode, Terminal } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PythonSourceModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleDownloadAppPy = () => {
    fetch('/app.py')
      .then(res => res.text())
      .then(text => {
        const blob = new Blob([text], { type: 'text/x-python' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'app.py';
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => {
        window.open('/app.py', '_blank');
      });
  };

  const handleDownloadRequirements = () => {
    const reqText = `streamlit>=1.35.0
plotly>=5.22.0
numpy>=1.24.0
pandas>=2.0.0
scipy>=1.10.0`;
    const blob = new Blob([reqText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'requirements.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    fetch('/app.py')
      .then(res => res.text())
      .then(text => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0B1320] border border-[#1E2D4A] rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#1E2D4A] bg-[#0E1726]">
          <div className="flex items-center gap-2.5">
            <FileCode className="w-5 h-5 text-[#00D4FF]" />
            <div>
              <h3 className="text-sm font-bold text-white font-['Rajdhani'] uppercase tracking-wider">
                GeoShield-AI &bull; Turnkey Streamlit Python Application (`app.py`)
              </h3>
              <p className="text-[11px] text-slate-400">
                Self-contained, deterministic Python code with vectorized NumPy & Plotly layers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#131E31] hover:bg-[#1A2840] border border-[#1E2D4A] text-xs text-slate-200 cursor-pointer"
            >
              {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>

            <button
              onClick={handleDownloadAppPy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#00D4FF] hover:bg-[#00B4D8] text-slate-950 font-bold text-xs font-['Rajdhani'] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download app.py</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1E2D4A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Execution Instructions Banner */}
        <div className="p-3 bg-[#131E31] border-b border-[#1E2D4A] text-xs font-['JetBrains_Mono'] text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Launch with: <code className="text-[#00D4FF] bg-[#080E18] px-2 py-0.5 rounded">streamlit run app.py</code></span>
          </div>
          <button
            onClick={handleDownloadRequirements}
            className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer self-start sm:self-auto"
          >
            Download requirements.txt
          </button>
        </div>

        {/* Code View Area */}
        <div className="flex-1 p-4 overflow-y-auto bg-[#080E18] text-slate-300 font-['JetBrains_Mono'] text-xs leading-relaxed">
          <div className="p-3 rounded bg-[#0D1525] border border-[#1E2D4A] text-slate-400 mb-3 text-[11px]">
            The complete <code>app.py</code> file has been written to the root directory of this repository and is ready for production execution.
          </div>
          <pre className="text-slate-200">
{`# Project GeoShield-AI: Stage 1 High-Fidelity Simulation & Command Dashboard
# Ministry of Earth Sciences (MoES) / IMD - SIH Problem Statement SIH26071
# Architecture: Streamlit + Plotly + NumPy + Pandas (Zero paid API keys, Zero heavy GDAL/Fiona)

import streamlit as st
import numpy as np
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
import hashlib
import json

# Topographic DEM Generation Z(x, y) & Hydraulic Accumulation
# Vectorized Slope Gradient Magnitude: grad_Z = sqrt((dZ/dx)^2 + (dZ/dy)^2)
# Hydrological Runoff: Runoff = max(0, Rainfall - Infiltration * (1 - Moisture))
# Geotechnical Slope Stability (Factor of Safety FS):
# FS = [c' + (gamma_sat * z * cos^2(theta) - u) * tan(phi')] / [gamma_sat * z * sin(theta) * cos(theta)]
# Monte Carlo Uncertainty Quantification (N = 500 Stochastic Runs)
# Dynamic Dijkstra Municipal Evacuation Pathfinding
# Common Alerting Protocol (CAP v1.2) JSON & XML Standard Export with SHA-256 Seal

# (View or download the full 550+ lines production script using the Download button above)`}
          </pre>
        </div>
      </div>
    </div>
  );
};
