/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Company, Branch, Department, BusinessUnit, User } from "../types";
import { 
  Building2, 
  MapPin, 
  Layers, 
  Activity, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Calendar, 
  Mail, 
  User as UserIcon,
  Globe2,
  DollarSign
} from "lucide-react";

interface CompanyMgmtModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function CompanyMgmtModule({ user, onPostActivity, onAddNotification }: CompanyMgmtModuleProps) {
  // Lists
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);

  // Selected for edits
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  // Forms controllers
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [branchCountry, setBranchCountry] = useState("");
  const [branchManager, setBranchManager] = useState("");

  const [showAddDept, setShowAddDept] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptBudget, setDeptBudget] = useState("");
  const [deptManager, setDeptManager] = useState("");
  const [deptBranchId, setDeptBranchId] = useState("");

  const [showAddBU, setShowAddBU] = useState(false);
  const [buName, setBuName] = useState("");
  const [buDivision, setBuDivision] = useState("");
  const [buTarget, setBuTarget] = useState("");

  // Loading state
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchStructure();
  }, []);

  const fetchStructure = async () => {
    setLoading(true);
    try {
      const [comRes, brRes, deptRes, buRes] = await Promise.all([
        fetch("/api/companies"),
        fetch("/api/branches"),
        fetch("/api/departments"),
        fetch("/api/business-units")
      ]);

      const [comData, brData, deptData, buData] = await Promise.all([
        comRes.json(),
        brRes.json(),
        deptRes.json(),
        buRes.json()
      ]);

      setCompanies(comData);
      setBranches(brData);
      setDepartments(deptData);
      setBusinessUnits(buData);
      
      if (brData.length > 0) {
        setDeptBranchId(brData[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCompany) return;
    try {
      const res = await fetch(`/api/companies/${editingCompany.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCompany)
      });
      if (res.ok) {
        setMsg("Company parameters synchronized perfectly.");
        onPostActivity("COMPANY_UPDATE", `Updated corporate master: ${editingCompany.name}`);
        onAddNotification("Company Updated", `Corporate headquarters values changed for ${editingCompany.name}`, "SYSTEM");
        setEditingCompany(null);
        fetchStructure();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) return;
    try {
      const res = await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: "comp-01",
          name: branchName,
          city: branchCity,
          country: branchCountry,
          managerName: branchManager
        })
      });
      if (res.ok) {
        onPostActivity("BRANCH_CREATE", `Registered branch: ${branchName} in ${branchCity}`);
        onAddNotification("Branch Registered", `Added branch node: ${branchName} inside Enterprise registry`, "SYSTEM");
        setBranchName("");
        setBranchCity("");
        setBranchCountry("");
        setBranchManager("");
        setShowAddBranch(false);
        fetchStructure();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBranch = async (id: string, name: string) => {
    //if (!window.confirm(`Are you absolutely sure you want to retire Branch: ${name}? All corresponding departments will require re-mapping.`)) return;
    try {
      const res = await fetch(`/api/branches/${id}`, { method: "DELETE" });
      if (res.ok) {
        onPostActivity("BRANCH_DELETE", `Retired branch node: ${name}`);
        onAddNotification("Branch Retired", `Branch registry for "${name}" retired and archived successfully.`, "SYSTEM");
        fetchStructure();
      } else {
        onAddNotification("Action Failed", `Unable to retire branch "${name}".`, "SYSTEM");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Unable to transmit branch deletion command.", "SYSTEM");
    }
  };

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: deptBranchId,
          name: deptName,
          budget: parseFloat(deptBudget) || 100000,
          managerName: deptManager
        })
      });
      if (res.ok) {
        onPostActivity("DEPT_CREATE", `Configured Department: ${deptName} with budget allocation`);
        onAddNotification("Department Added", `New department "${deptName}" configured inside structure registry.`, "SYSTEM");
        setDeptName("");
        setDeptBudget("");
        setDeptManager("");
        setShowAddDept(false);
        fetchStructure();
      } else {
        onAddNotification("Action Failed", `Unable to register department "${deptName}".`, "SYSTEM");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Unable to communicate new department entry.", "SYSTEM");
    }
  };

  const handleDeleteDept = async (id: string, name: string) => {
    //if (!window.confirm(`Are you absolutely sure you want to wipe Department: ${name}?`)) return;
    try {
      const res = await fetch(`/api/departments/${id}`, { method: "DELETE" });
      if (res.ok) {
        onPostActivity("DEPT_DELETE", `Wiped department node: ${name}`);
        onAddNotification("Department Deleted", `Department node "${name}" wiped from live index.`, "SYSTEM");
        fetchStructure();
      } else {
        onAddNotification("Action Failed", `Unable to wipe department node "${name}".`, "SYSTEM");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Unable to communicate department deletion command.", "SYSTEM");
    }
  };

  const handleAddBU = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/business-units", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: "comp-01",
          name: buName,
          division: buDivision,
          revenueTarget: parseFloat(buTarget) || 500000
        })
      });
      if (res.ok) {
        onPostActivity("BU_CREATE", `Constructed Business Unit: ${buName} targeting revenue models`);
        onAddNotification("Business Unit Registered", `New division "${buName}" added to the executive grid.`, "SYSTEM");
        setBuName("");
        setBuDivision("");
        setBuTarget("");
        setShowAddBU(false);
        fetchStructure();
      } else {
        onAddNotification("Action Failed", `Unable to allocate Business Unit "${buName}".`, "SYSTEM");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Failed to communicate new Business Unit registration.", "SYSTEM");
    }
  };

  const handleDeleteBU = async (id: string, name: string) => {
    //if (!window.confirm(`Are you absolutely sure you want to delete BU: ${name}?`)) return;
    try {
      const res = await fetch(`/api/business-units/${id}`, { method: "DELETE" });
      if (res.ok) {
        onPostActivity("BU_DELETE", `Deleted Business unit node: ${name}`);
        onAddNotification("Business Unit Retired", `Division node "${name}" retired and archived successfully.`, "SYSTEM");
        fetchStructure();
      } else {
        onAddNotification("Action Failed", `Could not delete division "${name}".`, "SYSTEM");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Unable to transmit division deletion command.", "SYSTEM");
    }
  };

  const activeCompany = companies[0];

  return (
    <div id="company-mgmt-container" className="space-y-6 font-mono text-xs text-slate-300">
      
      {/* 1. Global Company master panel */}
      {activeCompany && (
        <div id="company-master-card" className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="font-semibold text-white uppercase text-sm">{activeCompany.name}</h3>
                <p className="text-[10px] text-slate-500 font-sans tracking-wide mt-0.5">Corporate Meta Registry Ledger</p>
              </div>
            </div>
            
            <button
              onClick={() => setEditingCompany(activeCompany)}
              className="bg-slate-950 border border-slate-800 text-xs px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:cursor-pointer transition-colors flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Modify Parameters</span>
            </button>
          </div>

          {/* Grid properties */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
            <div>
              <p className="text-[10px] text-slate-500 font-mono font-medium uppercase tracking-wider">Stock Ticker Symbol</p>
              <p className="text-slate-300 font-semibold mt-1 font-mono">{activeCompany.ticker || "N/A"}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono font-medium uppercase tracking-wider">Primary Core Industry</p>
              <p className="text-slate-300 font-semibold mt-1 truncate">{activeCompany.industry}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono font-medium uppercase tracking-wider">HANA Founding Year</p>
              <p className="text-slate-300 font-semibold mt-1 font-mono">{activeCompany.foundedYear}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono font-medium uppercase tracking-wider">Registered Corporate Headquarters</p>
              <p className="text-slate-300 font-semibold mt-1 truncate">{activeCompany.headquarters}</p>
            </div>
          </div>
        </div>
      )}

      {/* Editing Company Modal (Conditional inline) */}
      {editingCompany && (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
          <h4 className="font-semibold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-blue-400" />
            <span>Edit Corporate Headquarters Parameters</span>
          </h4>
          <form onSubmit={handleUpdateCompany} className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-semibold text-slate-400">Enterprise Name</label>
              <input
                type="text"
                value={editingCompany.name}
                onChange={(e) => setEditingCompany({ ...editingCompany, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-semibold text-slate-400">Ticker Symbol</label>
              <input
                type="text"
                value={editingCompany.ticker}
                onChange={(e) => setEditingCompany({ ...editingCompany, ticker: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-semibold text-slate-400">Primary Industry Category</label>
              <input
                type="text"
                value={editingCompany.industry}
                onChange={(e) => setEditingCompany({ ...editingCompany, industry: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-semibold text-slate-400">Headquarters Address</label>
              <input
                type="text"
                value={editingCompany.headquarters}
                onChange={(e) => setEditingCompany({ ...editingCompany, headquarters: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
              />
            </div>

            <div className="col-span-full flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingCompany(null)}
                className="bg-slate-950 hover:bg-slate-800 px-3 py-1 text-xs rounded border border-slate-800 hover:cursor-pointer text-slate-400"
              >
                Discard
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1 text-xs rounded hover:cursor-pointer font-medium"
              >
                Sync parameters
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Branches, Departments and Business Units Panels split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* --- Branches panel (Left 6 cols) --- */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-slate-200">Global Hub Branches</h4>
            </div>
            <button
              onClick={() => setShowAddBranch(!showAddBranch)}
              className="bg-blue-900/30 text-blue-400 border border-blue-500/20 text-[10px] px-2 py-1 rounded hover:bg-blue-900/50 hover:cursor-pointer transition-all flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Launch Branch</span>
            </button>
          </div>

          {/* Add Branch Inline Form */}
          {showAddBranch && (
            <form onSubmit={handleAddBranch} className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-lg space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Branch Name</label>
                  <input
                    type="text"
                    required
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="e.g. EMEA Regional Hub"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Location City</label>
                  <input
                    type="text"
                    required
                    value={branchCity}
                    onChange={(e) => setBranchCity(e.target.value)}
                    placeholder="e.g. Pune"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Country</label>
                  <input
                    type="text"
                    required
                    value={branchCountry}
                    onChange={(e) => setBranchCountry(e.target.value)}
                    placeholder="e.g. India"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">General Manager Name</label>
                  <input
                    type="text"
                    required
                    value={branchManager}
                    onChange={(e) => setBranchManager(e.target.value)}
                    placeholder="e.g. Gunter Grass"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddBranch(false)}
                  className="bg-slate-900 hover:bg-slate-800 px-2 py-0.5 text-xs rounded border border-slate-800 hover:cursor-pointer text-slate-400"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-0.5 text-xs rounded hover:cursor-pointer"
                >
                  Submit node
                </button>
              </div>
            </form>
          )}

          {/* Branches display list */}
          <div className="space-y-2.5">
            {branches.map(br => (
              <div key={br.id} className="p-3 bg-slate-950/60 border border-slate-850 hover:border-slate-800 rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-200 tracking-tight">{br.name}</span>
                    <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1 rounded font-bold uppercase tracking-wider font-mono">NODE</span>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-slate-500 font-sans">
                    <span className="flex items-center gap-1">
                      <Globe2 className="w-3 h-3" />
                      <span>{br.city}, {br.country}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <UserIcon className="w-3 h-3 text-slate-500" />
                      <span>GM: {br.managerName}</span>
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteBranch(br.id, br.name)}
                  className="text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-slate-900 transition-colors hover:cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* --- Departments panel (Right 6 cols) --- */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <h4 className="font-semibold text-slate-200">Corporate Departments</h4>
            </div>
            <button
              onClick={() => setShowAddDept(!showAddDept)}
              className="bg-blue-900/30 text-blue-400 border border-blue-500/20 text-[10px] px-2 py-1 rounded hover:bg-blue-900/50 hover:cursor-pointer transition-all flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Map Department</span>
            </button>
          </div>

          {/* Add Dept Inline Form */}
          {showAddDept && (
            <form onSubmit={handleAddDept} className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-lg space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Department Name</label>
                  <input
                    type="text"
                    required
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    placeholder="e.g. Sales"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Capital Budget ($)</label>
                  <input
                    type="number"
                    required
                    value={deptBudget}
                    onChange={(e) => setDeptBudget(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Allocated Branch</label>
                  <select
                    value={deptBranchId}
                    onChange={(e) => setDeptBranchId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1.5 text-xs text-slate-200"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-500">Department Head manager</label>
                  <input
                    type="text"
                    required
                    value={deptManager}
                    onChange={(e) => setDeptManager(e.target.value)}
                    placeholder="e.g. Diana Ross"
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-xs text-slate-200"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddDept(false)}
                  className="bg-slate-900 hover:bg-slate-800 px-2 py-0.5 text-xs rounded border border-slate-800 hover:cursor-pointer text-slate-400"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-0.5 text-xs rounded hover:cursor-pointer"
                >
                  Confirm Mapping
                </button>
              </div>
            </form>
          )}

          {/* Departments display list */}
          <div className="space-y-2.5">
            {departments.map(dept => {
              const matchedBranch = branches.find(b => b.id === dept.branchId);
              return (
                <div key={dept.id} className="p-3 bg-slate-950/60 border border-slate-850 hover:border-slate-800 rounded-lg flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-200 tracking-tight">{dept.name}</span>
                      <span className="text-[8px] bg-purple-950 text-purple-400 border border-purple-500/20 px-1 rounded font-mono font-bold uppercase tracking-wider">DEPT</span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-slate-500 font-sans">
                      <span className="flex items-center gap-0.5">
                        <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                        <span>Budget: ${(dept.budget).toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <UserIcon className="w-3 h-3 text-slate-500" />
                        <span>Head: {dept.managerName}</span>
                      </span>
                    </div>
                    {matchedBranch && (
                      <p className="text-[8px] text-emerald-400 font-mono">Location assigned: {matchedBranch.name}</p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteDept(dept.id, dept.name)}
                    className="text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-slate-900 transition-colors hover:cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 3. Business Units Panel (Full page width) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-400" />
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider">HANA Parallel Business Units</h4>
          </div>
          <button
            onClick={() => setShowAddBU(!showAddBU)}
            className="bg-blue-900/30 text-blue-400 border border-blue-500/20 text-[10px] px-2.5 py-1.2 rounded hover:bg-blue-900/50 hover:cursor-pointer transition-all flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Launch Business Unit</span>
          </button>
        </div>

        {/* Add BU Form */}
        {showAddBU && (
          <form onSubmit={handleAddBU} className="bg-slate-950/80 border border-slate-800 p-4 rounded-lg space-y-3 font-sans">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[9px] font-mono uppercase text-slate-500">Unit Name</label>
                <input
                  type="text"
                  required
                  value={buName}
                  onChange={(e) => setBuName(e.target.value)}
                  placeholder="e.g. Edge Hardware Division"
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2.5 text-xs text-slate-200"
                />
              </div>
              <div>
                <label className="text-[9px] font-mono uppercase text-slate-500">Target Segment Division</label>
                <input
                  type="text"
                  required
                  value={buDivision}
                  onChange={(e) => setBuDivision(e.target.value)}
                  placeholder="e.g. Core Hardware"
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2.5 text-xs text-slate-200"
                />
              </div>
              <div>
                <label className="text-[9px] font-mono uppercase text-slate-500">Annual Target Revenue ($)</label>
                <input
                  type="number"
                  required
                  value={buTarget}
                  onChange={(e) => setBuTarget(e.target.value)}
                  placeholder="e.g. 7000000"
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2.5 text-xs text-slate-200"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowAddBU(false)}
                className="bg-slate-900 hover:bg-slate-800 px-3 py-1 text-xs rounded border border-slate-800 hover:cursor-pointer text-slate-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1 text-xs rounded hover:cursor-pointer"
              >
                Construct BU Unit
              </button>
            </div>
          </form>
        )}

        {/* Business Units Tables */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left font-sans">
            <thead className="bg-slate-950 font-mono text-[10px] text-slate-400 border-b border-slate-800 uppercase">
              <tr>
                <th className="p-3 font-semibold">Unit Node Name</th>
                <th className="p-3 font-semibold">Segment division</th>
                <th className="p-3 font-semibold text-right">Revenue Milestone target</th>
                <th className="p-3 font-semibold text-center">Execution Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/30">
              {businessUnits.map((bu) => (
                <tr key={bu.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="p-3 font-semibold text-slate-200 font-mono">{bu.name}</td>
                  <td className="p-3 text-slate-450">{bu.division}</td>
                  <td className="p-3 text-right text-emerald-400 font-mono font-semibold">₹{bu.revenueTarget.toLocaleString()}</td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleDeleteBU(bu.id, bu.name)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-slate-950 transition-colors hover:cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
