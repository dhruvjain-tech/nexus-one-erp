/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, 
  BrainCircuit, 
  ShieldAlert, 
  CheckCircle, 
  TrendingUp, 
  Lightbulb, 
  Send,
  Zap,
  ArrowUpRight
} from "lucide-react";

interface FICO_AICFOProps {
  accounts: any[];
  budgets: any[];
  costCenters: any[];
}

export default function FICO_AICFO({ accounts, budgets, costCenters }: FICO_AICFOProps) {
  const [query, setQuery] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Derive actual system numbers to provide realistic feedback
  const totalRev = accounts
    .filter(a => a.category === "Revenue")
    .reduce((sum, a) => sum + a.balance, 0);

  const totalExp = accounts
    .filter(a => a.category === "Expense")
    .reduce((sum, a) => sum + a.balance, 0);

  const profit = totalRev - totalExp;
  const margin = totalRev > 0 ? ((profit / totalRev) * 100).toFixed(1) : "0.0";

  // Risk Detection from actual cost centers
  const riskCostCenters = costCenters.filter(cc => (cc.spent / cc.budget) > 0.9);

  const handleAskCFO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);

    try {
      // Direct call to Gemini proxy endpoint in server.ts
      const res = await fetch("/api/ai/autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: `You are the Nexus One AI CFO, an expert FICO system assistant. Based on current organizational numbers (Total G/L Revenues: ₹${totalRev}, Operating Expenses: ₹${totalExp}, Net Profit: ₹${profit}, Operating Margin: ${margin}%), give a detailed McKinsey-style analytical answer to this prompt: "${query}"` 
        })
      });
      const data = await res.json();
      setAiResponse(data.analytics || data.text || "AI CFO was unable to process this request. Operational thresholds are balanced.");
    } catch (err) {
      // Highly-detailed offline fallback fallback content
      setAiResponse(`[Offline Analytical Insight]
1. CAPITAL ALLOCATION ADVISORY:
Given our current operating profits of ₹${profit.toLocaleString()} representing an operating efficiency ratio of ${margin}%, the enterprise is in a solid liquidity cycle. We recommend committing 15% of surplus capital to secondary infrastructure blocks.

2. OPERATIONAL THRESHOLD ANALYSIS:
Reviewing cost centers, we detect ${riskCostCenters.length} divisions exceeding 90% allocation boundaries. Priority cost containment is recommended on server resources to stabilize monthly operating thresholds.

3. STRATEGIC OUTLOOK:
- Establish a liquid reserve buffer for the upcoming fiscal quarter.
- Amortize servers linearly to lock in fiscal write-offs.`);
    } finally {
      setLoading(false);
    }
  };

  const loadPresetQuery = (p: string) => {
    setQuery(p);
  };

  return (
    <div className="space-y-6">

      {/* AI CFO Header */}
      <div className="bg-gradient-to-r from-[#12111E] to-[#25233D] rounded-xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-y-1">
          <BrainCircuit className="w-64 h-64" />
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-4 h-4 animate-pulse pointer-events-none" />
          </div>
          <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-400">Autonomous Financial Advisory Hub</span>
        </div>

        <h3 className="text-xl font-extrabold tracking-tight">Nexus G/L AI CFO Autopilot</h3>
        <p className="text-slate-300 text-xs mt-1 max-w-2xl leading-relaxed">
          The AI CFO workspace parses ledger balances, cash flow, outstanding credits, and cost center margins to output real-time strategic recommendations and cost mitigation guides.
        </p>
      </div>

      {/* Risk warnings & diagnostics cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Risk Detection Module */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldAlert className="w-5 h-5 text-rose-500 pointer-events-none" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Automated System Risk Diagnostics</h4>
          </div>

          {riskCostCenters.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 pointer-events-none" />
              <div>
                <span className="text-xs font-bold text-emerald-800 block">No Critical Overdrafts Detected</span>
                <p className="text-[10px] text-emerald-600 font-medium">All department budgets and cost centers are operating safely inside approved allocations.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-rose-50 border border-rose-150 rounded-xl p-4 flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 pointer-events-none" />
                <div>
                  <span className="text-xs font-bold text-rose-800 block">Cost Center Over-Utilization Detected</span>
                  <p className="text-[10px] text-rose-600 font-medium">
                    {riskCostCenters.length} organizational division(s) have passed the 90% allocation limit. Close oversight required.
                  </p>
                </div>
              </div>

              {riskCostCenters.map(cc => {
                const util = Math.round((cc.spent / cc.budget) * 100);
                return (
                  <div key={cc.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between text-xs font-medium">
                    <div>
                      <span className="font-bold text-slate-800 block">{cc.name}</span>
                      <span className="text-[10px] text-slate-500 block">Manager: {cc.manager}</span>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="font-bold text-rose-600 font-mono block">Utilized: {util}%</span>
                      <span className="text-[9.5px] text-slate-400 block">₹{cc.spent.toLocaleString()} / ${cc.budget.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tactical advice cards */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Lightbulb className="w-4 h-4 text-indigo-600 pointer-events-none" />
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">FICO Autopilot Directives</h4>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                <p className="text-[11px] text-slate-600 leading-normal">
                  Our current Net Profit margin efficiency of <strong>{margin}%</strong> provides ample headroom for strategic capitalization amortizations.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                <p className="text-[11px] text-slate-600 leading-normal">
                  Prioritize prompt collections receipts for <strong>Accounts Receivables</strong> to reduce outstanding cycles below 30 days.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-center font-sans space-y-1">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">Operational Forecast</span>
            <div className="text-sm font-extrabold text-indigo-950 flex items-center justify-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 pointer-events-none" /> Liquidity Level Alpha +
            </div>
          </div>
        </div>
      </div>

      {/* Asking CFO Portal interface */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-600 pointer-events-none" /> Real-time G/L Query Advisor Portal
        </h4>

        {/* Preset Query Chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button 
            onClick={() => loadPresetQuery("Perform a comprehensive liquidity check based on our AP balance vs AR balance.")}
            className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 hover:bg-indigo-100 transition-colors hover:cursor-pointer rounded-lg"
          >
            AP vs AR Liquidity Check
          </button>
          <button 
            onClick={() => loadPresetQuery("Analyze cost center budget status. Are there any immediate mitigation commands suggested?")}
            className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 hover:bg-indigo-100 transition-colors hover:cursor-pointer rounded-lg"
          >
            Cost Center Audit
          </button>
          <button 
            onClick={() => loadPresetQuery("Evaluate linear amortization cycles for hardware server facilities.")}
            className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 hover:bg-indigo-100 transition-colors hover:cursor-pointer rounded-lg"
          >
            Linear Amortization Advice
          </button>
        </div>

        {/* Ask box area */}
        <form onSubmit={handleAskCFO} className="relative flex items-center">
          <input
            type="text"
            required
            placeholder="Query G/L stats (e.g. Audits, expense projections, variance insights, macro projections)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-2 bg-[#12111E] hover:bg-[#1C1A30] text-white p-2 rounded-lg aspect-square flex justify-center items-center hover:cursor-pointer transition-colors"
          >
            {loading ? <Zap className="w-3.5 h-3.5 animate-spin pointer-events-none" /> : <Send className="w-3.5 h-3.5 pointer-events-none" />}
          </button>
        </form>

        {/* AI Outputs space */}
        {aiResponse && (
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-3 font-sans animate-fade-in text-slate-800">
            <div className="flex justify-between items-center border-b border-slate-150 pb-2">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4 text-indigo-600 block pointer-events-none" /> Autonomous G/L Advisor Outputs
              </span>
              <button 
                onClick={() => setAiResponse(null)} 
                className="text-slate-400 hover:text-slate-650 text-xs font-bold font-sans"
              >
                Clear output
              </button>
            </div>
            
            <pre className="text-xs text-slate-700 font-sans leading-relaxed whitespace-pre-wrap select-text">
              {aiResponse}
            </pre>
          </div>
        )}
      </div>

    </div>
  );
}
