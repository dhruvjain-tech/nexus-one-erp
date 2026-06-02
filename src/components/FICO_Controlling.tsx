/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sliders, 
  Building, 
  Target, 
  Layers, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  Percent, 
  Coins,
  X
} from "lucide-react";

interface CostCenter {
  id: string;
  name: string;
  manager: string;
  budget: number;
  spent: number;
}

interface ProfitCenter {
  id: string;
  name: string;
  manager: string;
  revenue: number;
  cost: number;
}

interface InternalOrder {
  id: string;
  name: string;
  budget: number;
  spent: number;
  status: "ACTIVE" | "COMPLETED" | string;
}

interface BudgetDescriptor {
  id: string;
  department: string;
  fiscalYear: string;
  allocated: number;
  spent: number;
}

interface FICO_ControllingProps {
  costCenters: CostCenter[];
  profitCenters: ProfitCenter[];
  internalOrders: InternalOrder[];
  budgets: BudgetDescriptor[];
  onAddCostCenter: (cc: Omit<CostCenter, "id">) => Promise<void>;
  onAddProfitCenter: (pc: Omit<ProfitCenter, "id">) => Promise<void>;
  onAddInternalOrder: (io: Omit<InternalOrder, "id" | "status">) => Promise<void>;
  onAddBudget: (b: Omit<BudgetDescriptor, "id">) => Promise<void>;
}

export default function FICO_Controlling({
  costCenters,
  profitCenters,
  internalOrders,
  budgets,
  onAddCostCenter,
  onAddProfitCenter,
  onAddInternalOrder,
  onAddBudget
}: FICO_ControllingProps) {

  const [activeTab, setActiveTab] = useState<"cc" | "pc" | "io" | "variance">("cc");

  const [showAddForm, setShowAddForm] = useState(false);

  // CC Form
  const [ccName, setCcName] = useState("");
  const [ccManager, setCcManager] = useState("");
  const [ccBudget, setCcBudget] = useState("");

  // PC Form
  const [pcName, setPcName] = useState("");
  const [pcManager, setPcManager] = useState("");
  const [pcRevenue, setPcRevenue] = useState("");
  const [pcCost, setPcCost] = useState("");

  // IO Form
  const [ioName, setIoName] = useState("");
  const [ioBudget, setIoBudget] = useState("");

  // Budget Form
  const [bDept, setBDept] = useState("");
  const [bAlloc, setBAlloc] = useState("");
  const [bYear, setBYear] = useState("2026");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "cc") {
      if (!ccName.trim() || !ccBudget) return;
      await onAddCostCenter({
        name: ccName,
        manager: ccManager || "G/L Controller",
        budget: parseFloat(ccBudget),
        spent: 0
      });
      setCcName("");
      setCcBudget("");
    } else if (activeTab === "pc") {
      if (!pcName.trim()) return;
      await onAddProfitCenter({
        name: pcName,
        manager: pcManager || "Division Head",
        revenue: parseFloat(pcRevenue) || 0,
        cost: parseFloat(pcCost) || 0
      });
      setPcName("");
      setPcRevenue("");
      setPcCost("");
    } else if (activeTab === "io") {
      if (!ioName.trim() || !ioBudget) return;
      await onAddInternalOrder({
        name: ioName,
        budget: parseFloat(ioBudget),
        spent: 0
      });
      setIoName("");
      setIoBudget("");
    } else if (activeTab === "variance") {
      if (!bDept.trim() || !bAlloc) return;
      await onAddBudget({
        department: bDept,
        allocated: parseFloat(bAlloc),
        spent: 0,
        fiscalYear: bYear
      });
      setBDept("");
      setBAlloc("");
    }
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab select slider */}
      <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200">
        <button
          onClick={() => { setActiveTab("cc"); setShowAddForm(false); }}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeTab === "cc" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Cost Centers</span>
        </button>
        <button
          onClick={() => { setActiveTab("pc"); setShowAddForm(false); }}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeTab === "pc" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Profit Centers</span>
        </button>
        <button
          onClick={() => { setActiveTab("io"); setShowAddForm(false); }}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeTab === "io" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Internal Orders</span>
        </button>
        <button
          onClick={() => { setActiveTab("variance"); setShowAddForm(false); }}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeTab === "variance" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Department Budgets</span>
        </button>
      </div>

      {/* Primary header */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex justify-between items-center">
        <div>
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
            {activeTab === "cc" && "Cost Centers Registry"}
            {activeTab === "pc" && "Profit Centers Registry"}
            {activeTab === "io" && "Internal Projects Orders"}
            {activeTab === "variance" && "Department Allocation Variance Tracker"}
          </h4>
          <span className="text-[11px] text-slate-500 block leading-tight mt-1">
            {activeTab === "cc" && "Aggregates divisional costs against preset operational budgets."}
            {activeTab === "pc" && "Tracks discrete corporate revenue sources and operating margins."}
            {activeTab === "io" && "Controls budgets for specialized short-term internal projects."}
            {activeTab === "variance" && "Compares allocated department capital with actual recorded expenditures."}
          </span>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-indigo-600 to-blue-600 font-bold hover:from-indigo-650 hover:to-blue-650 text-white text-xs px-4 py-2 rounded-lg flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Master</span>
        </button>
      </div>

      {/* Expandable creation drawers */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-slate-800">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <span className="text-xs font-bold uppercase text-slate-800">Create Controlling Master Element</span>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {activeTab === "cc" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Cost Center Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Server Farm Operations"
                  value={ccName}
                  onChange={(e) => setCcName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Assigned Manager</label>
                <input
                  type="text"
                  placeholder="e.g. Alice Chen"
                  value={ccManager}
                  onChange={(e) => setCcManager(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Allocated Budget Limit ($)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 150000"
                  value={ccBudget}
                  onChange={(e) => setCcBudget(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>
          )}

          {activeTab === "pc" && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Profit Center Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Auto Cloud SaaS Segment"
                  value={pcName}
                  onChange={(e) => setPcName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Branch Head Manager</label>
                <input
                  type="text"
                  placeholder="e.g. Bob Vance"
                  value={pcManager}
                  onChange={(e) => setPcManager(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Seeded Revenue ($)</label>
                <input
                  type="number"
                  placeholder="e.g. 500000"
                  value={pcRevenue}
                  onChange={(e) => setPcRevenue(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Assigned Cost Division ($)</label>
                <input
                  type="number"
                  placeholder="e.g. 200000"
                  value={pcCost}
                  onChange={(e) => setPcCost(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>
          )}

          {activeTab === "io" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Internal Order Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI-FICO Autopilot Integration"
                  value={ioName}
                  onChange={(e) => setIoName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Internal Order Limit ($)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 50000"
                  value={ioBudget}
                  onChange={(e) => setIoBudget(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>
          )}

          {activeTab === "variance" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Corporate Department</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HR & Recruiting, Legal Division"
                  value={bDept}
                  onChange={(e) => setBDept(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Annual Allocation ($)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 450000"
                  value={bAlloc}
                  onChange={(e) => setBAlloc(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Fiscal Year</label>
                <input
                  type="text"
                  value={bYear}
                  onChange={(e) => setBYear(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-white hover:bg-slate-100 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
            >
              Discard
            </button>
            <button
              type="submit"
              className="bg-[#12111E] hover:bg-[#1C1A30] text-white px-4 py-2 text-xs rounded-lg font-bold"
            >
              Commit Element
            </button>
          </div>
        </form>
      )}

      {/* Tab content listings */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        
        {/* Cost Centers Tab display */}
        {activeTab === "cc" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-3">Cost Code ID</th>
                  <th className="p-3">Cost Division Name</th>
                  <th className="p-3">Appointed Controller</th>
                  <th className="p-3 text-right">Assigned Budget Limit</th>
                  <th className="p-3 text-right">Spend Outflow</th>
                  <th className="p-3">Capacity Spent Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 bg-white text-slate-700">
                {costCenters.map(cc => {
                  const spendPercent = Math.min(100, Math.round((cc.spent / cc.budget) * 100));
                  return (
                    <tr key={cc.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-700">{cc.id}</td>
                      <td className="p-3 font-semibold text-slate-800">{cc.name}</td>
                      <td className="p-3 text-slate-500">{cc.manager}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">₹{cc.budget.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-slate-600 font-semibold">₹{cc.spent.toLocaleString()}</td>
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className={spendPercent > 90 ? "text-rose-600" : spendPercent > 70 ? "text-amber-600" : "text-indigo-600"}>{spendPercent}% Spent</span>
                          </div>
                          <div className="w-40 bg-slate-100 rounded-full h-1.5">
                            <div style={{ width: `${spendPercent}%` }} className={`h-full rounded-full ${
                              spendPercent > 90 ? "bg-rose-500" : spendPercent > 70 ? "bg-amber-400" : "bg-indigo-600"
                            }`}></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Profit Centers Tab display */}
        {activeTab === "pc" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-3">PC Code ID</th>
                  <th className="p-3">Brand Segment Division</th>
                  <th className="p-3">Appointed Manager</th>
                  <th className="p-3 text-right">Allocated Revenues</th>
                  <th className="p-3 text-right">Divisional Expenditures</th>
                  <th className="p-3 text-right font-bold">Operating Margin profit</th>
                  <th className="p-3 text-center">Net Margin Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 bg-white text-slate-700">
                {profitCenters.map(pc => {
                  const profit = pc.revenue - pc.cost;
                  const marginPercent = pc.revenue > 0 ? ((profit / pc.revenue) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={pc.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-700">{pc.id}</td>
                      <td className="p-3 font-semibold text-slate-800">{pc.name}</td>
                      <td className="p-3 text-slate-500">{pc.manager}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-650">₹{pc.revenue.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-slate-600">₹{pc.cost.toLocaleString()}</td>
                      <td className={`p-3 text-right font-mono font-bold ${profit >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        ₹{profit.toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          profit >= 0 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"
                        }`}>
                          {marginPercent}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Internal Projects Orders Tab display */}
        {activeTab === "io" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-3">Order Project ID</th>
                  <th className="p-3">Internal Project Scope Description</th>
                  <th className="p-3 text-right">Assigned Capital ceiling</th>
                  <th className="p-3 text-right font-bold">Project Outflow Drafts</th>
                  <th className="p-3">Settlement Allocation Capacity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 bg-white text-slate-700">
                {internalOrders.map(io => {
                  const spendPercent = Math.min(100, Math.round((io.spent / io.budget) * 100));
                  return (
                    <tr key={io.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-700">{io.id}</td>
                      <td className="p-3 font-semibold text-slate-800">{io.name}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">₹{io.budget.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-slate-650 font-semibold">₹{io.spent.toLocaleString()}</td>
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className={spendPercent > 90 ? "text-rose-600" : "text-indigo-600"}>{spendPercent}% Used</span>
                          </div>
                          <div className="w-40 bg-slate-100 rounded-full h-1.5 animate-pulse">
                            <div style={{ width: `${spendPercent}%` }} className={`h-full rounded-full ${
                              spendPercent > 90 ? "bg-rose-500" : "bg-indigo-600"
                            }`}></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Detailed variance matrix Tab display */}
        {activeTab === "variance" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="p-3">Department Segment</th>
                  <th className="p-3">Fiscal Year</th>
                  <th className="p-3 text-right">Allocated Department Budget</th>
                  <th className="p-3 text-right">Actual Ledger Booked expenditure</th>
                  <th className="p-3 text-right font-bold">Absolute Budget variance</th>
                  <th className="p-3">Utilization Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 bg-white text-slate-700">
                {budgets.map(b => {
                  const variance = b.allocated - b.spent;
                  const variancePercent = Math.round((b.spent / b.allocated) * 100);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 font-semibold text-slate-800">{b.department}</td>
                      <td className="p-3 font-mono text-slate-500">{b.fiscalYear}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">₹{b.allocated.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-slate-650 font-semibold">₹{b.spent.toLocaleString()}</td>
                      <td className={`p-3 text-right font-mono font-bold ${variance >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        ₹{variance.toLocaleString()} ({variance >= 0 ? "Surplus" : "Overdraft"})
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          variancePercent > 95 ? "bg-rose-50 border-rose-200 text-rose-700 animate-pulse" : "bg-emerald-50 border-emerald-200 text-emerald-700"
                        }`}>
                          {variancePercent}% Allocated
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
