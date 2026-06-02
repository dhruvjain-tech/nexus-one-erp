import React from "react";
import { ShieldAlert, RefreshCw, LayoutGrid, AlertTriangle } from "lucide-react";

interface ErrorFallbackProps {
  error: Error;
  errorId: string;
  moduleName: string;
  timestamp: string;
  onReset: () => void;
  onGoHome: () => void;
}

export default function ErrorFallback({
  error,
  errorId,
  moduleName,
  timestamp,
  onReset,
  onGoHome,
}: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] w-full py-16 px-4 md:px-8 font-sans">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden text-left">
        {/* Decorative corner accent */}
        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-rose-500/10 to-transparent pointer-events-none" />

        {/* Brand / Title Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block leading-tight">
              Nexus One System Recovery
            </span>
            <h2 className="text-lg font-bold text-slate-100 tracking-tight">
              Component Exception Shielded
            </h2>
          </div>
        </div>

        {/* Narrative */}
        <p className="text-xs text-slate-350 leading-relaxed">
          The Nexus One core engine has intercepted an unhandled runtime error within the{" "}
          <span className="font-extrabold text-blue-400 font-mono">[{moduleName}]</span> module. 
          To protect data integrity and avoid blank white pages, this component was isolated automatically.
        </p>

        {/* Error Details Board */}
        <div className="my-6 bg-slate-950 border border-slate-800/80 rounded-xl p-5 space-y-3 font-mono text-[11px] leading-relaxed relative">
          <div className="flex justify-between items-center text-slate-500">
            <span>Exception Source:</span>
            <span className="text-slate-300 font-extrabold">{moduleName}</span>
          </div>
          <div className="flex justify-between items-center text-slate-500">
            <span>Security Error ID:</span>
            <span className="text-rose-400 font-bold tracking-wider">{errorId}</span>
          </div>
          <div className="flex justify-between items-center text-slate-500">
            <span>Exception Timestamp:</span>
            <span className="text-slate-300">{new Date(timestamp).toLocaleString()}</span>
          </div>
          <div className="border-t border-slate-800/60 pt-3 mt-1">
            <span className="text-slate-400 block font-bold mb-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-500" />
              Runtime Message:
            </span>
            <div className="bg-slate-900 border border-rose-500/15 text-rose-300 font-mono p-2.5 rounded-lg overflow-x-auto text-[10.5px] max-h-24">
              {error.message || String(error)}
            </div>
          </div>
        </div>

        {/* Controls Layout */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            onClick={onReset}
            className="flex-1 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-650 hover:to-rose-750 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-lg shadow-rose-900/15"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload & Retry Component</span>
          </button>
          
          <button
            onClick={onGoHome}
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-md"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
