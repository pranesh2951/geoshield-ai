import React, { useState } from 'react';
import { FileCode, Copy, Check, Download, CheckCircle2, Cloud } from 'lucide-react';

interface StreamlitCodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StreamlitCodeViewer: React.FC<StreamlitCodeViewerProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const streamlitGuide = `# =============================================================================
# GeoShield-AI (SIH26071) - Streamlit Community Cloud Hostable App
# File: app.py (Main entry point for free hosting on share.streamlit.io)
# =============================================================================

# To deploy for FREE on Streamlit Community Cloud:
# 1. Push this repo to GitHub.
# 2. Go to share.streamlit.io -> "New app"
# 3. Select repo, branch 'main', and specify main file: app.py
# 4. Click 'Deploy!' - Streamlit reads requirements.txt and launches automatically.

# Full app.py code is stored in the root directory 'app.py' and ready to run:
# pip install -r requirements.txt
# streamlit run app.py
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(streamlitGuide);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#00D4FF]/40 bg-[#0C1422] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1A2C46] bg-[#141F32] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-5 w-5 text-[#00D4FF]" />
            <div>
              <h3 className="font-display-tactical text-base font-bold text-white uppercase tracking-wide">
                Streamlit Community Cloud Hostable App (`app.py`)
              </h3>
              <p className="text-xs font-mono-tactical text-slate-400">
                100% Free Python Hosting Ready • Main File: <code>app.py</code> • Dependencies: <code>requirements.txt</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-[#1E304D] bg-[#101B2D] px-3 py-1.5 text-xs font-mono-tactical text-slate-300 hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Instructions'}</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1C2C45] hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-lg border border-[#10B981]/30 bg-[#0C1E1B] p-3 text-xs font-mono-tactical text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
            <span>
              <strong>app.py</strong> and <strong>requirements.txt</strong> have been created in your project root! You can directly push this to GitHub and deploy to <strong>share.streamlit.io</strong> with zero configuration.
            </span>
          </div>

          <div className="rounded-xl border border-[#1A2942] bg-[#080E18] p-4 text-[12px] font-mono-tactical text-slate-300">
            <p className="text-[#00D4FF] font-bold mb-2">🚀 Steps to host on Streamlit Community Cloud for free:</p>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
              <li>Export or push this repository to GitHub.</li>
              <li>Log in to <a href="https://share.streamlit.io" target="_blank" rel="noreferrer" className="text-[#00D4FF] underline">share.streamlit.io</a> with GitHub.</li>
              <li>Click <strong>&quot;Create app&quot;</strong> and select your repository.</li>
              <li>Set <strong>Main file path</strong> to <code>app.py</code>.</li>
              <li>Click <strong>&quot;Deploy&quot;</strong>! Your live URL will be ready in under 2 minutes.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
