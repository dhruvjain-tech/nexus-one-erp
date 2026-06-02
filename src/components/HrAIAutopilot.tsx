/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  BrainCircuit, 
  Sparkles, 
  TrendingUp, 
  ShieldAlert, 
  UserCheck, 
  HelpCircle,
  Play,
  RotateCcw,
  Zap,
  Activity,
  ThumbsDown,
  Database
} from "lucide-react";

interface HrAIAutopilotProps {
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function HrAIAutopilot({ onPostActivity, onAddNotification }: HrAIAutopilotProps) {
  const [mode, setMode] = useState<string>("attrition");
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [findings, setFindings] = useState<string>("");
  const [diagnosticTraces, setDiagnosticTraces] = useState<string[]>([]);

  // Form selections parameters
  const [depth, setDepth] = useState<string>("deep");
  const [targetDept, setTargetDept] = useState<string>("All");

  const runAnalysis = async () => {
    try {
      setAnalyzing(true);
      setFindings("");
      
      const traceLines = [
        "Initializing SAP SuccessFactors AI Core...",
        "Fetching employee directory data contexts...",
        "Extracting monthly shift clocks and absenteeism indexes...",
        "Parsing withholding tax ratios and salary benchmarks...",
        "Performing statistical attrition risks & talent modeling..."
      ];

      setDiagnosticTraces([]);
      for (let i = 0; i < traceLines.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 400));
        setDiagnosticTraces(prev => [...prev, `[INIT] ${traceLines[i]}`]);
      }

      const res = await fetch("/api/hr/ai-autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          payload: { depth, targetDept }
        })
      });

      if (res.ok) {
        const data = await res.json();
        setFindings(data.text);
        
        onPostActivity("HR_AI_ANALYTICS", `Executed high-fidelity HR AI Director audit for: ${mode.toUpperCase()}`);
        onAddNotification("AI Talent Report Complete", `Statistical report for ${mode} has been generated.`, "HR");
      } else {
        setFindings("AI Model core computation timeout. Review your Gemini keys or local database matrices.");
      }
    } catch (err: any) {
      console.error(err);
      setFindings("Autopilot core engine computation failed with error: " + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header element */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-violet-400">
            <BrainCircuit className="w-5 h-5 text-purple-400 animate-pulse" />
            <h3 className="font-bold text-sm tracking-wider uppercase font-mono">SAP HCM Executive AI HR Director</h3>
          </div>
          <p className="text-slate-400 text-xs">
            Leverage Gemini generative models combined with corporate datasets to evaluate talent risks, attrition, skill sets mismatching, and promotion succession plans.
          </p>
        </div>

        <span className="bg-purple-950/40 border border-purple-500/20 text-purple-400 px-3 py-1.5 rounded-lg text-xs font-bold font-mono uppercase tracking-widest block text-center">
          ⚡ Gemini Active Engine
        </span>
      </div>

      {/* Selector of analysis target & options */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Controls element */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h4 className="font-bold text-xs uppercase text-slate-200 border-b border-slate-800 pb-2.5 font-mono">
            Analytical Models Tuning
          </h4>

          <div className="space-y-4 font-mono text-xs">
            
            {/* Mode selection */}
            <div className="space-y-2">
              <label className="text-[9px] text-slate-500 uppercase font-bold block">Analysis Strategy Model</label>
              
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode("attrition")}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between hover:cursor-pointer transition-colors ${
                    mode === "attrition" 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-300 font-bold" 
                      : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Attrition & Attrit Risks</span>
                  </span>
                  <Zap className={`w-3 h-3 ${mode === "attrition" ? "text-purple-400" : "text-slate-700"}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setMode("satisfaction")}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between hover:cursor-pointer transition-colors ${
                    mode === "satisfaction" 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-300 font-bold" 
                      : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Sentiment & satisfaction</span>
                  </span>
                  < Zap className={`w-3 h-3 ${mode === "satisfaction" ? "text-purple-400" : "text-slate-700"}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setMode("planning")}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between hover:cursor-pointer transition-colors ${
                    mode === "planning" 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-300 font-bold" 
                      : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Workforce Capacity Plan</span>
                  </span>
                  <Zap className={`w-3 h-3 ${mode === "planning" ? "text-purple-400" : "text-slate-700"}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setMode("succession")}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between hover:cursor-pointer transition-colors ${
                    mode === "succession" 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-300 font-bold" 
                      : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>HiPo & Succession Plans</span>
                  </span>
                  <Zap className={`w-3 h-3 ${mode === "succession" ? "text-purple-400" : "text-slate-700"}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setMode("audit")}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between hover:cursor-pointer transition-colors ${
                    mode === "audit" 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-300 font-bold" 
                      : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Gap Audit & Promotion</span>
                  </span>
                  <Zap className={`w-3 h-3 ${mode === "audit" ? "text-purple-400" : "text-slate-700"}`} />
                </button>
              </div>

            </div>

            {/* Target parameters */}
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-850">
              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Audit Depth</label>
                <select
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded py-1 px-1 text-slate-300 focus:outline-none"
                >
                  <option value="deep">Full Deep Analytics</option>
                  <option value="compact">Brief Summary</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Target Department</label>
                <select
                  value={targetDept}
                  onChange={(e) => setTargetDept(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded py-1 px-1 text-slate-300 focus:outline-none"
                >
                  <option value="All">All Departments</option>
                  <option value="Finance & Accounts">Finance Only</option>
                  <option value="Global Procurement">Procurement Only</option>
                </select>
              </div>
            </div>

            <button
              onClick={runAnalysis}
              disabled={analyzing}
              className="w-full bg-purple-650 hover:bg-purple-600 text-white font-bold py-2.5 rounded-lg mt-2 tracking-wide flex items-center justify-center gap-1.5 hover:cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-purple-200" />
              <span>{analyzing ? "Running AI Modeling..." : "Begin AI Strategic Audit"}</span>
            </button>

          </div>
        </div>

        {/* Analytical console / results */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <h4 className="font-bold text-xs uppercase text-slate-200 border-b border-slate-800 pb-2.5 font-mono flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-400" />
              AI Strategic Insights Feed
            </h4>

            {/* Trace logs while running, or output format */}
            {analyzing ? (
              <div className="font-mono text-[10px] text-purple-400 leading-normal bg-slate-950 border border-slate-850/80 p-4 rounded-xl space-y-1 h-[250px] overflow-y-auto">
                {diagnosticTraces.map((tr, idx) => (
                  <p key={idx} className="animate-fade-in">{tr}</p>
                ))}
                <div className="animate-pulse pt-2 flex items-center gap-1">
                  <span className="h-1 text-purple-405 italic inline-block w-full">Processing tensors against S/4HANA records...</span>
                </div>
              </div>
            ) : findings ? (
              <div className="font-mono text-xs text-slate-300 leading-relaxed bg-slate-950 border border-slate-850 p-4 rounded-xl h-[330px] overflow-y-auto whitespace-pre-line text-left">
                {findings}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 border border-dashed border-slate-800/80 rounded-xl text-center text-slate-600 italic font-mono text-[11px] h-[330px]">
                <BrainCircuit className="w-10 h-10 text-slate-700 mb-3 animate-pulse" />
                <p>Auditor Console Staging. Configure parameters and execute model matrix analysis.</p>
              </div>
            )}
          </div>

          {findings && !analyzing && (
            <div className="flex justify-end gap-2 text-xs font-mono">
              <button
                onClick={() => {
                  setFindings("");
                  setDiagnosticTraces([]);
                }}
                className="bg-slate-950 border border-slate-850 text-slate-500 hover:text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 hover:cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Monitor</span>
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
