/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Employee, Department, Branch } from "../types";
import { 
  Users, 
  Search, 
  Network, 
  TrendingUp, 
  Plus, 
  Filter, 
  PlusCircle, 
  Award, 
  UserCheck, 
  X, 
  ChevronRight, 
  ChevronDown, 
  Building,
  Target
} from "lucide-react";

interface HrDirectoryProps {
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function HrDirectory({ onPostActivity, onAddNotification }: HrDirectoryProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [workforcePlans, setWorkforcePlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeptFilter, setSelectedDeptFilter] = useState("All");
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  
  // Org Chart expansion mapping
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    "emp-01": true, // CEO Dhruv Patel expanded by default
    "emp-02": true  // CFO Marcus Sterling expanded by default
  });

  // Forecasting targets creation
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [planDept, setPlanDept] = useState("Finance & Accounts");
  const [planTarget, setPlanTarget] = useState("8");
  const [planBudget, setPlanBudget] = useState("650000");

  useEffect(() => {
    fetchDirectoryData();
  }, []);

  const fetchDirectoryData = async () => {
    try {
      setLoading(true);
      const [empRes, deptRes, brRes, plansRes] = await Promise.all([
        fetch("/api/hr/employees"),
        fetch("/api/departments"),
        fetch("/api/branches"),
        fetch("/api/hr/workforce-plan")
      ]);

      const emps = await empRes.json();
      const depts = await deptRes.json();
      const brs = await brRes.json();
      const plans = await plansRes.json();

      setEmployees(emps);
      setDepartments(depts);
      setBranches(brs);
      setWorkforcePlans(plans);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentCount = employees.filter(emp => emp.department === planDept).length;
    const targetVal = parseInt(planTarget);
    const gapVal = targetVal - currentCount;

    try {
      const res = await fetch("/api/hr/workforce-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: "2026",
          department: planDept,
          targetCount: targetVal,
          currentCount,
          gap: gapVal > 0 ? gapVal : 0,
          budgetAllocation: parseFloat(planBudget)
        })
      });

      if (res.ok) {
        onPostActivity("HR_PLAN_CREATE", `Updated capacity forecasts mapping targets for ${planDept}`);
        onAddNotification("Capacity Plan Configured", `Updated staffing targets to ${planTarget} for ${planDept}.`, "HR");
        
        setShowAddPlan(false);
        fetchDirectoryData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleNode = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filtration logic
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          emp.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDeptFilter === "All" || emp.department === selectedDeptFilter;
    return matchesSearch && matchesDept;
  });

  // Org Chart Node component
  const renderOrgMemberNode = (emp: Employee, depth = 0) => {
    // Determine direct reports in this mock reporting structure
    // Since we know CEO (emp-01) is root, CFO (emp-02) and and others report to CEO.
    // Elena to CFO.
    let directReports: Employee[] = [];
    if (emp.id === "emp-01") {
      directReports = employees.filter(e => e.id !== "emp-01" && (e.role?.includes("CFO") || e.role?.includes("COO") || e.role?.includes("CTO") || e.role?.includes("VP") || e.role?.includes("Manager")));
    } else if (emp.role?.includes("CFO") || emp.role?.includes("Manager")) {
      directReports = employees.filter(e => e.id !== "emp-01" && e.id !== emp.id && e.department === emp.department && !e.role?.includes("CFO") && !e.role?.includes("Manager"));
    }

    const isExpanded = !!expandedNodes[emp.id];
    const hasReports = directReports.length > 0;

    return (
      <div key={emp.id} className="space-y-2 select-none" style={{ marginLeft: `${depth * 24}px` }}>
        <div className="flex items-center gap-2">
          {hasReports ? (
            <button 
              onClick={() => toggleNode(emp.id)} 
              className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white cursor-pointer transition-colors"
            >
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <span className="w-5.5 h-5.5 block" />
          )}

          <div 
            onClick={() => setSelectedProfile(emp)}
            className="bg-slate-950 border border-slate-850 hover:border-slate-650 p-2.5 rounded-lg flex items-center justify-between gap-6 cursor-pointer transition-colors w-full max-w-sm"
          >
            <div className="space-y-0.5">
              <p className="font-bold text-slate-200 text-xs">{emp.name}</p>
              <p className="text-[9px] text-blue-400 uppercase font-mono">{emp.role}</p>
            </div>
            <span className="text-[10px] text-slate-500 font-mono italic uppercase block">
              {emp.department}
            </span>
          </div>
        </div>

        {hasReports && isExpanded && (
          <div className="border-l border-slate-800 pl-1 py-1 space-y-2 mt-1">
            {directReports.map(report => renderOrgMemberNode(report, 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500 font-mono text-xs">
        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
        Formatting corporate reporting hierarchies...
      </div>
    );
  }

  // Root CEO
  const ceoEmployee = employees.find(e => e.id === "emp-01") || employees[0];

  return (
    <div className="space-y-6">

      {/* Grid: Profiles List & Interactive Org Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Directory Listing */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h4 className="font-bold text-xs uppercase text-slate-200 font-mono flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-400" />
              Corporate Registry Directory
            </h4>

            {/* Quick search & filter bar */}
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-44">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
                <input
                  type="text"
                  placeholder="Filter heads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-[11px] rounded py-1 pl-7.5 pr-2 focus:outline-none w-full text-slate-350"
                />
              </div>

              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-[10px] rounded px-1 text-slate-400 w-28"
              >
                <option value="All">All Depts</option>
                <option value="Finance & Accounts">Finance</option>
                <option value="Global Procurement">Procurement</option>
                <option value="Enterprise Sales">Sales</option>
                <option value="Research & Development">R&D</option>
              </select>
            </div>
          </div>

          <p className="text-slate-400 text-xs">
            Filter profiles globally. Click on any employee card details to inspect skills, certifications record, salary allocations, and tenure.
          </p>

          <div className="space-y-2 h-[410px] overflow-y-auto pr-1">
            {filteredEmployees.map((emp) => (
              <div 
                key={emp.id} 
                onClick={() => setSelectedProfile(emp)}
                className="bg-slate-950/40 border border-slate-850 hover:border-slate-700/80 p-3 rounded-lg flex items-center justify-between gap-2.5 cursor-pointer transition-colors font-mono text-xs"
              >
                <div>
                  <h5 className="font-bold text-slate-200">{emp.name}</h5>
                  <p className="text-[9px] text-slate-500 mt-1 uppercase block">{emp.branch} • Joined {emp.joinDate}</p>
                </div>

                <div className="text-right space-y-1">
                  <span className="inline-block px-1.5 py-0.2 bg-slate-900 border border-slate-800 rounded font-bold text-blue-400 text-[9px] uppercase">
                    {emp.role}
                  </span>
                  <p className="text-[10px] text-slate-500">{emp.department}</p>
                </div>
              </div>
            ))}

            {filteredEmployees.length === 0 && (
              <div className="py-12 border border-dashed border-slate-800 text-center text-slate-600 rounded-xl italic font-mono text-[11px]">
                Zero staffing matches discovered in active directories.
              </div>
            )}
          </div>
        </div>

        {/* Interactive Org Chart viz */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Network className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Interactive Organization Tree</h4>
          </div>

          <p className="text-slate-400 text-xs">
            Expand nodes interactively to visually parse structural reporting chains. Click on nodes to load full dossiers.
          </p>

          <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-4 h-[410px] overflow-y-auto font-mono space-y-3">
            {ceoEmployee ? (
              renderOrgMemberNode(ceoEmployee, 0)
            ) : (
              <div className="text-center py-12 text-slate-600 italic">No structure initialized. Board employees first.</div>
            )}
          </div>
        </div>

      </div>

      {/* Workforce Planning & Forecasting targets */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Workforce Headcount & Capacity Forecasts</h4>
          </div>

          <button
            onClick={() => setShowAddPlan(!showAddPlan)}
            className="bg-slate-950 border border-slate-800 hover:bg-slate-800 text-[10px] text-orange-400 px-2.5 py-1 rounded flex items-center gap-1 hover:cursor-pointer transition-colors font-mono"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Map New Target</span>
          </button>
        </div>

        <p className="text-slate-400 text-xs">
          Align capacity gaps with active corporate targets across departments. Gap matrices updates dynamically based on directory changes.
        </p>

        {showAddPlan && (
          <form onSubmit={handleCreatePlan} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 font-mono text-xs">
            <h5 className="font-bold text-[10px] uppercase text-slate-400 pb-1.5 border-b border-slate-850">Map Staff Capacity Targets</h5>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[9px] text-slate-500 uppercase block mb-1">Target Department</label>
                <select
                  value={planDept}
                  onChange={(e) => setPlanDept(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                >
                  <option value="Finance & Accounts">Finance & Accounts</option>
                  <option value="Global Procurement">Global Procurement</option>
                  <option value="Enterprise Sales">Enterprise Sales</option>
                  <option value="Research & Development">Research & Development</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">FY26 Target Headcount</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={planTarget}
                  onChange={(e) => setPlanTarget(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-slate-300"
                />
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">FY26 Budget Allocation ($)</label>
                <input
                  type="number"
                  required
                  value={planBudget}
                  onChange={(e) => setPlanBudget(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-[11px] pt-1">
              <button
                type="button"
                onClick={() => setShowAddPlan(false)}
                className="bg-slate-900 hover:bg-slate-800 py-0.5 px-3 rounded border border-slate-800 text-slate-500 hover:cursor-pointer"
              >
                Discard
              </button>
              <button
                type="submit"
                className="bg-orange-650 hover:bg-orange-600 text-white py-0.5 px-4 rounded font-bold hover:cursor-pointer"
              >
                Save Targets
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto rounded-lg border border-slate-850">
          <table className="w-full text-left font-mono text-[10px]">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3 font-semibold">Allocated Department</th>
                <th className="p-3 font-semibold text-center">Active Heads</th>
                <th className="p-3 font-semibold text-center">Target FY26</th>
                <th className="p-3 font-semibold text-center">Staff Gap</th>
                <th className="p-3 font-semibold text-right">Budget Allotment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/60 bg-slate-900/10">
              {workforcePlans.map((plan, i) => {
                const activeCount = employees.filter(emp => emp.department === plan.department).length;
                const gap = Math.max(0, plan.targetCount - activeCount);

                return (
                  <tr key={i} className="hover:bg-slate-950/20 text-slate-400">
                    <td className="p-3 font-bold text-slate-300">{plan.department}</td>
                    <td className="p-3 text-center">{activeCount} Heads</td>
                    <td className="p-3 text-center font-bold text-slate-200">{plan.targetCount}</td>
                    <td className="p-3 text-center">
                      {gap > 0 ? (
                        <span className="text-orange-400 font-bold">+{gap} Open Slots</span>
                      ) : (
                        <span className="text-emerald-400 font-bold">Saturated</span>
                      )}
                    </td>
                    <td className="p-3 text-right font-bold text-slate-300">₹{plan.budgetAllocation?.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Profile dossier modal */}
      {selectedProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-950 border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 font-mono text-xs text-slate-300 relative shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
              <div>
                <h4 className="font-bold text-slate-100 text-sm tracking-wide">{selectedProfile.name}</h4>
                <p className="text-[9px] text-blue-400 uppercase mt-0.5">Staff Dossier Core Card</p>
              </div>
              <button 
                onClick={() => setSelectedProfile(null)} 
                className="text-slate-500 hover:text-white hover:cursor-pointer text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-[10px] leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-850">
                <p><strong>Department:</strong> {selectedProfile.department}</p>
                <p><strong>Branch Office:</strong> {selectedProfile.branch}</p>
                <p><strong>Core Role:</strong> {selectedProfile.role}</p>
                <p><strong>Personnel ID:</strong> {selectedProfile.id}</p>
                <p><strong>Status state:</strong> <span className="text-emerald-400 font-bold uppercase">{selectedProfile.status}</span></p>
                <p><strong>Annual Salary:</strong> ₹{selectedProfile.salary?.toLocaleString()}</p>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-[9px] text-slate-500 uppercase flex items-center gap-1"><Award className="w-3.5 h-3.5 text-yellow-500" /> Competency Matrix</h5>
                <div className="flex flex-wrap gap-1">
                  {(selectedProfile.skills || ["Analytical Audit", "ERP Integrations", "Database Normalization"]).map((sk: string, i: number) => (
                    <span key={i} className="bg-slate-900 border border-slate-800 text-[9px] px-2 py-0.5 rounded text-slate-400">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-[9px] text-slate-500 uppercase flex items-center gap-1"><UserCheck className="w-3.5 h-3.5 text-blue-500" /> Authorized Licenses</h5>
                <div className="flex flex-wrap gap-1">
                  {(selectedProfile.certifications || ["S/4HANA Certified specialist", "ITIL Master Cert"]).map((cr: string, i: number) => (
                    <span key={i} className="bg-slate-900 border border-slate-800 text-[9px] px-2 py-0.5 rounded text-blue-400">
                      {cr}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-[8.5px] text-slate-500 leading-normal border-t border-slate-850 pt-3">
                Dossier state verified by SAP HCM Core and Company Management Ledger protocols.
              </div>
            </div>

            <button
              onClick={() => setSelectedProfile(null)}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded hover:cursor-pointer transition-colors"
            >
              Close Dossier dossier
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
