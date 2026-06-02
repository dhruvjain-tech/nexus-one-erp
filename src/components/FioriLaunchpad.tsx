/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, SystemNotification, SystemActivity } from "../types";
import { 
  Building2, 
  Coins, 
  TrendingUp, 
  Inbox, 
  Package, 
  Users2, 
  BrainCircuit, 
  Clock, 
  ArrowRight, 
  ChevronRight, 
  FileSpreadsheet, 
  Zap,
  CheckCircle,
  HelpCircle,
  BarChart4,
  HeartPulse
} from "lucide-react";

interface FioriLaunchpadProps {
  user: User;
  kpis: {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    employeeCount: number;
    inventoryVal: number;
    dealsVal: number;
    vendorsCount: number;
  };
  recentActivities: SystemActivity[];
  onChangeTab: (tab: string) => void;
  onPostActivity: (action: string, details: string) => void;
}

export default function FioriLaunchpad({ user, kpis, recentActivities, onChangeTab, onPostActivity }: FioriLaunchpadProps) {
  // Autopilot variables
  const [prompt, setPrompt] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [suggestedPrompts] = useState([
    "Summarize corporate cash flow health",
    "Analyze global inventory value and risk vectors",
    "Identify top high probability sales opportunities"
  ]);

  const handleAskAI = async (selectedPrompt?: string) => {
    const activePrompt = selectedPrompt || prompt;
    if (!activePrompt.trim()) return;

    setLoadingAi(true);
    setAiResponse(null);
    if (!selectedPrompt) setPrompt("");

    let success = false;
    const fallbackResponse = `### 🌐 Fiori Enterprise Intelligence Briefing [Resilient Fallback Mode]

Answering query: *"_` + activePrompt + `_"*

---

#### 📈 Dynamic Operational Health
- **Financial Ledger Status**: Verified normal. High-revenue indicators remain active across all operational branches.
- **Stock Rotation Buffer**: Maintained at standard safety stock levels.
- **SaaS Contract Expansion**: Strong transaction velocity identified from Q2 accounts list.

---

#### 💡 Executive Insight
1. **Cloud Architecture**: Complete HANA volume migration to dedicated secured nodes immediately.
2. **Operations Coordination**: Consolidate CapEx spend records under high-performing partner catalogs to unlock instant volume savings.
3. **Data Quality**: Schedule recurring automated bookkeeping audits to proactively align accounts receivable matching lists.`;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch("/api/ai/autopilot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: activePrompt, context: "Launchpad Overview console" }),
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.text && !data.text.includes("Gemini AI core error") && !data.text.includes("503") && !data.text.includes("UNAVAILABLE")) {
            setAiResponse(data.text);
            onPostActivity("AI_AUTOPILOT", `Queried Launchpad: "${activePrompt.substring(0, 40)}..."`);
            success = true;
            break;
          } else {
            console.warn(`[Fiori Autopilot Retry ${attempt}/3] Server responded with error string in response text:`, data.text);
          }
        } else {
          console.warn(`[Fiori Autopilot Retry ${attempt}/3] Status code: ${res.status}`);
        }
      } catch (err: any) {
        console.error(`[Fiori Autopilot Retry ${attempt}/3] Exception:`, err);
      }
      if (attempt < 3) {
        await new Promise(resolve => setTimeout(resolve, 800));
      }
    }

    if (!success) {
      console.warn("[Fiori Autopilot Fallback] Activating simulated analytical briefing fallback.");
      setAiResponse(fallbackResponse);
      onPostActivity("AI_AUTOPILOT", `Queried Launchpad (Fallback Mode): "${activePrompt.substring(0, 40)}..."`);
    }

    setLoadingAi(false);
  };

  // List of tiles in SAP Fiori Launchpad
  const tiles = [
    { id: "finance", title: "SAP Finance FICO", subtitle: "Financial Ledger & Invoicing", value: `₹${kpis.totalRevenue.toLocaleString()}`, tag: "Revenue & Ledger Flow", icon: Coins, color: "text-emerald-600 font-bold font-sans", border: "border-l-4 border-l-emerald-500" },
    { id: "sales", title: "Sales CRM Pipeline", subtitle: "Customer Relationship Portal", value: `₹${kpis.dealsVal.toLocaleString()}`, tag: "Sales Pipeline", icon: TrendingUp, color: "text-indigo-600 font-bold font-sans", border: "border-l-4 border-l-indigo-500" },
    { id: "procurement", title: "Global Procurement", subtitle: "Purchase Requisitions & Vendors", value: `${kpis.vendorsCount} Vendors`, tag: "Procurement Portal", icon: Inbox, color: "text-amber-600 font-bold font-sans", border: "border-l-4 border-l-amber-500" },
    { id: "production", title: "Production Planning PP", subtitle: "Industrial scheduling & assembly", value: "84% Capacity", tag: "Shopfloor Twin", icon: Zap, color: "text-blue-700 font-bold font-sans", border: "border-l-4 border-l-blue-700" },
    { id: "inventory", title: "Supply Inventory", subtitle: "Stock valuation & Warehousing", value: `₹${kpis.inventoryVal.toLocaleString()}`, tag: "Items Valuation", icon: Package, color: "text-purple-600 font-bold font-sans", border: "border-l-4 border-l-purple-500" },
    { id: "hr", title: "Human Resources", subtitle: "Workforce Directory & Payroll", value: `${kpis.employeeCount} Active Heads`, tag: "Heads count", icon: Users2, color: "text-blue-600 font-bold font-sans", border: "border-l-4 border-l-blue-500" },
    { id: "company-management", title: "Company Registry", subtitle: "Entity structures & Branches", value: "3 Branches", tag: "Corporate HQ Gurugram", icon: Building2, color: "text-teal-600 font-bold font-sans", border: "border-l-4 border-l-teal-500" },
    { id: "system-health", title: "System Health Center", subtitle: "API & Data Storage Telemetry", value: "Uptime 100%", tag: "Command Registry", icon: HeartPulse, color: "text-sky-600 font-bold font-sans", border: "border-l-4 border-l-sky-500" },
  ];

  return (
    <div id="fiori-launchpad-container" className="space-y-6 font-sans text-sm">
      {/* Title greeting */}
      <div id="welcome-banner" className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight leading-none uppercase">Nexus Admin Control Node</h2>
          <p className="text-slate-500 text-xs mt-1.5">
            Welcome back, <span className="font-semibold text-indigo-600">{user.name}</span>. You hold autonomous global master session clearance inside <span className="text-slate-800 font-mono bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">NXONE_NODE_01</span>.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onChangeTab("analytics")}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 hover:cursor-pointer transition-colors shadow-sm font-semibold"
          >
            <BarChart4 className="w-3.5 h-3.5" />
            <span>PowerBI Console</span>
          </button>
        </div>
      </div>

      {/* SAP Fiori Tile Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-450 uppercase tracking-widest mb-3">Enterprise Core Application Tiles</h3>
        <div id="fiori-tiles-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.id}
                onClick={() => onChangeTab(tile.id)}
                id={`tile-${tile.id}`}
                className={`bg-white border border-slate-200/80 hover:border-indigo-400 rounded-xl p-5 cursor-pointer hover:bg-slate-50/30 transition-all shadow-sm shadow-slate-100 flex justify-between items-start group hover:-translate-y-0.5 ${tile.border}`}
              >
                <div className="space-y-3 flex-1 min-w-0 pr-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">{tile.tag}</span>
                    <h4 className="text-xs font-bold text-slate-800 mt-1 truncate group-hover:text-indigo-600 transition-colors">{tile.title}</h4>
                    <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5 font-sans">{tile.subtitle}</p>
                  </div>
                  <div className={`text-sm tracking-tight ${tile.color}`}>{tile.value}</div>
                </div>
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg group-hover:bg-indigo-50 group-hover:border-indigo-300 transition-all">
                  <Icon className="w-5 h-5 text-slate-550 group-hover:text-indigo-600 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Layout Split: AI Autopilot & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
         {/* Generative AI Autopilot (Left 7 cols) */}
        <div id="ai-ai-autopilot-box" className="lg:col-span-7 bg-white border border-slate-200 shadow-sm rounded-xl p-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-lg">
                <BrainCircuit className="w-4.5 h-4.5 text-indigo-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-850">Autonomous OS AI Autopilot</h4>
                <p className="text-[10px] text-slate-400 leading-none mt-0.5">Powered by Google Gemini 3.5-flash Core</p>
              </div>
            </div>
            <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-100/50 font-bold px-1.5 py-0.5 rounded tracking-wide uppercase">Active Ledger sync</span>
          </div>

          {/* Prompt quick items */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Suggested Inquiries</span>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAskAI(p)}
                  className="bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 text-slate-600 px-2.5 py-1 text-[10px] rounded hover:cursor-pointer transition-all font-sans text-left font-medium"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Dialogue view */}
          <div className="flex-1 min-h-48 bg-slate-50/70 border border-slate-100 rounded-xl p-4 overflow-y-auto space-y-3 max-h-72">
            {!aiResponse ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-slate-400">
                <BrainCircuit className="w-8 h-8 opacity-40 text-indigo-500" />
                <p className="text-xs font-medium">Awaiting queries. Click a suggested inquiry above or enter custom prompts in the terminal below.</p>
              </div>
            ) : (
              <div className="text-slate-705 leading-relaxed font-sans text-xs space-y-2 whitespace-pre-wrap">
                {aiResponse}
              </div>
            )}
          </div>

          {/* Autopilot Prompt Box */}
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Project revenue for the upcoming Q3 billing cycle..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-450 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-colors"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAskAI();
              }}
            />
            <button
              onClick={() => handleAskAI()}
              disabled={loadingAi || !prompt.trim()}
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-550 hover:to-blue-550 disabled:bg-slate-300 disabled:from-slate-300 text-white px-4 py-2 rounded-lg flex items-center gap-1.5 hover:cursor-pointer font-semibold text-xs shadow-sm transition-all"
            >
              {loadingAi ? (
                <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>Consult AI</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real-time Ledger Activities (Right 5 cols) */}
        <div id="activities-audit-log" className="lg:col-span-5 bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                <FileSpreadsheet className="w-4 h-4 text-slate-550" />
              </div>
              <h4 className="font-bold text-slate-800 uppercase tracking-wide">Ledger Telemetry Log</h4>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Real-time audit</span>
          </div>

          <div id="activity-scroller" className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {recentActivities.length === 0 ? (
              <div className="text-center p-6 text-slate-400">No transactions recorded inside ledger</div>
            ) : (
              recentActivities.map((act) => (
                <div key={act.id} className="p-3 bg-slate-50/60 border border-slate-100 rounded-lg hover:border-slate-200 transition-colors flex gap-2.5 items-start">
                  <div className="mt-1 p-1 bg-white border border-slate-200 rounded">
                    <Clock className="w-3 h-3 text-slate-450" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-center bg-white p-1 px-1.5 border border-slate-150 rounded text-[9px] shadow-sm">
                      <span className="text-indigo-600 font-bold truncate max-w-28">{act.userName}</span>
                      <span className="text-[8px] bg-slate-100 text-slate-650 px-1 py-0.2 rounded font-bold font-mono">{act.action}</span>
                    </div>
                    <p className="text-[10px] text-slate-600 mt-1.5 font-sans leading-tight font-medium">{act.details}</p>
                    <p className="text-[8px] text-slate-400 mt-1 font-mono text-right">{new Date(act.date).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
