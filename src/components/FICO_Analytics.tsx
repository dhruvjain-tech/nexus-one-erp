/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  Percent, 
  Coins 
} from "lucide-react";

interface FicoAccount {
  id: string;
  name: string;
  category: string;
  balance: number;
}

interface VendorInvoice {
  id: string;
  vendorName: string;
  amount: number;
  dueDate: string;
  status: string;
}

interface CustomerInvoice {
  id: string;
  customer: string;
  amount: number;
  dueDate: string;
  status: string;
}

interface FICO_AnalyticsProps {
  accounts: FicoAccount[];
  payables: VendorInvoice[];
  receivables: CustomerInvoice[];
  costCenters: any[];
  profitCenters: any[];
}

export default function FICO_Analytics({ 
  accounts, 
  payables, 
  receivables, 
  costCenters, 
  profitCenters 
}: FICO_AnalyticsProps) {
  
  // Total Revenues (GL category: "Revenue")
  const totalRev = accounts
    .filter(a => a.category === "Revenue")
    .reduce((sum, a) => sum + a.balance, 0);

  // Total Expenses (GL category: "Expense")
  const totalExp = accounts
    .filter(a => a.category === "Expense")
    .reduce((sum, a) => sum + a.balance, 0);

  // Net Operating Margin
  const netProfit = totalRev - totalExp;
  const marginPercent = totalRev > 0 ? ((netProfit / totalRev) * 100).toFixed(1) : "0.0";

  // Outstanding Accounts Payable
  const outstandingAP = payables
    .filter(p => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amount, 0);

  // Outstanding Accounts Receivable
  const outstandingAR = receivables
    .filter(r => r.status === "PENDING")
    .reduce((sum, r) => sum + r.amount, 0);

  // Health Score Calculation based on Profit Margin + AR/AP balance ratio
  const profitMarginFactor = Math.min(100, Math.max(0, (netProfit / (totalRev || 1)) * 100));
  const apArRatio = outstandingAP > 0 ? (outstandingAR / outstandingAP) : 1;
  const healthScore = Math.min(100, Math.max(40, Math.round(60 + (profitMarginFactor * 0.3) + (Math.min(1.5, apArRatio) * 10))));

  return (
    <div className="space-y-6">
      {/* KPI Balances Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total revenue */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-emerald-500 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">FICO Total Revenues</span>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">₹{totalRev.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3 block pointer-events-none" /> +14.2% QoQ
            </span>
          </div>
          <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl">
            <ArrowUpRight className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Total expenses */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-rose-500 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Operating Expenses</span>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">₹{totalExp.toLocaleString()}</span>
            <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-0.5">
              <ArrowDownRight className="w-3 h-3 block pointer-events-none" /> -3.5% vs budget limit
            </span>
          </div>
          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
            <ArrowDownRight className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Net margins */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-indigo-600 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Net Operating Profit</span>
            <span className={`text-xl font-extrabold tracking-tight ${netProfit >= 0 ? "text-slate-900" : "text-rose-600"}`}>
              ₹{netProfit.toLocaleString()}
            </span>
            <span className="text-[10px] text-indigo-600 font-semibold">
              Margin efficiency: {marginPercent}%
            </span>
          </div>
          <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
            <Coins className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Financial health score */}
        <div className="bg-white border border-slate-200 border-l-4 border-l-violet-600 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">FICO Health Rating</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-indigo-950 tracking-tight">{healthScore}</span>
              <span className="text-xs text-slate-400 font-medium">/ 100</span>
            </div>
            <span className={`text-[10px] uppercase font-bold tracking-wide ${
              healthScore >= 85 ? "text-emerald-600" : "text-amber-500"
            }`}>
              {healthScore >= 85 ? "Excellent Status" : "Prime Status"}
            </span>
          </div>
          <div className="p-2.5 bg-violet-50 border border-violet-100 text-violet-600 rounded-xl">
            <Percent className="w-5 h-5 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Primary SVG Charts Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Payables vs Receivables */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Liquidity Mapping (Payables vs Receivables)</h4>
          <p className="text-slate-500 text-[11px] leading-tight">Compares current outstanding invoices booked in system registries.</p>
          
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-around h-48">
            <div className="flex flex-col items-center space-y-2">
              <span className="text-xs text-slate-500 font-semibold font-sans">Outstanding Payables</span>
              <div className="w-16 bg-rose-200 border border-rose-300 rounded-t-lg transition-all h-28 flex flex-col justify-end items-center relative group">
                <div className="absolute -top-6 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  ₹{outstandingAP.toLocaleString()}
                </div>
                <div style={{ height: `${Math.min(100, Math.max(10, (outstandingAP / Math.max(1, outstandingAP + outstandingAR)) * 100))}%` }} className="w-full bg-rose-500 rounded-t-sm"></div>
              </div>
              <span className="text-xs font-bold text-rose-600">₹{outstandingAP.toLocaleString()}</span>
            </div>

            <div className="h-full border-r border-slate-200 border-dashed"></div>

            <div className="flex flex-col items-center space-y-2">
              <span className="text-xs text-slate-500 font-semibold font-sans">Outstanding Receivables</span>
              <div className="w-16 bg-emerald-200 border border-emerald-300 rounded-t-lg transition-all h-28 flex flex-col justify-end items-center relative group">
                <div className="absolute -top-6 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  ₹{outstandingAR.toLocaleString()}
                </div>
                <div style={{ height: `${Math.min(100, Math.max(10, (outstandingAR / Math.max(1, outstandingAP + outstandingAR)) * 100))}%` }} className="w-full bg-emerald-500 rounded-t-sm"></div>
              </div>
              <span className="text-xs font-bold text-emerald-600">₹{outstandingAR.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Financial health speedo indicator */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">FICO Capital Health</h4>
            <p className="text-slate-500 text-[11px] leading-tight">Operational threshold assessment based on liquid covenants.</p>
          </div>

          <div className="flex justify-center items-center py-4">
            <div className="relative w-32 h-16 flex items-end justify-center overflow-hidden">
              {/* Semi-circle Gauge */}
              <div className="absolute inset-0 w-32 h-32 rounded-full border-[10px] border-slate-100"></div>
              <div className={`absolute inset-0 w-32 h-32 rounded-full border-[10px] border-indigo-600 border-b-transparent border-r-transparent rotate-[45deg] transition-transform`}></div>
              
              <div className="flex flex-col items-center z-10">
                <span className="text-2xl font-extrabold text-slate-900 leading-none">{healthScore}%</span>
                <span className="text-[9px] font-bold text-slate-400 tracking-wide uppercase mt-1">OPERATIONAL RATING</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs border-b border-slate-150 pb-1.5">
              <span className="text-slate-500 font-medium">Revenues Run Rate</span>
              <span className="text-slate-900 font-bold">₹{(totalRev * 4).toLocaleString()}/yr</span>
            </div>
            <div className="flex items-center justify-between text-xs border-b border-slate-150 pb-1.5">
              <span className="text-slate-500 font-medium">Cash Reserve Liquidity</span>
              <span className="text-slate-900 font-bold">100% Covenants Matched</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controlling (CO) Analyzers (Cost vs Profit centers) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Cost Centers utilization ratio */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Cost Center Utilization</h4>
          <p className="text-slate-500 text-[11px] leading-none">Compares booked expense totals against assigned budget limits.</p>
          
          <div className="space-y-4 pt-2">
            {costCenters.map(cc => {
              const utilIndex = Math.min(100, Math.round((cc.spent / cc.budget) * 100));
              return (
                <div key={cc.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800">{cc.name}</span>
                    <span className="text-slate-500">{utilIndex}% spent (${cc.spent.toLocaleString()} / ${cc.budget.toLocaleString()})</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        utilIndex > 85 ? "bg-amber-500" : "bg-indigo-600"
                      }`}
                      style={{ width: `${utilIndex}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Profit Center Profitability */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Profit Center Margins</h4>
          <p className="text-slate-500 text-[11px] leading-none">Evaluates actual divisional performance and operating outputs.</p>
          
          <div className="space-y-4 pt-2">
            {profitCenters.map(pc => {
              const margin = pc.revenue - pc.cost;
              const marginPercent = pc.revenue > 0 ? ((margin / pc.revenue) * 100).toFixed(1) : "0.0";
              return (
                <div key={pc.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">{pc.name}</span>
                    <span className="text-[10px] text-slate-500 block leading-none mt-1">Manager: {pc.manager}</span>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-xs font-bold text-slate-900">₹{margin.toLocaleString()} profit</div>
                    <div className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-emerald-50 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">
                      {marginPercent}% net margin
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
