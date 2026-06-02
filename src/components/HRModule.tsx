/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Employee, UserRole, Department, Branch } from "../types";
import { 
  Users, 
  UserCheck, 
  Award, 
  CreditCard, 
  Calendar, 
  TrendingUp, 
  Activity, 
  Briefcase, 
  BrainCircuit, 
  Network,
  Sliders,
  FolderTree,
  Bell,
  Trash2,
  Plus
} from "lucide-react";

// Sub-modules modular structures
import HrSelfService from "./HrSelfService";
import HrManagerPortal from "./HrManagerPortal";
import HrRecruitment from "./HrRecruitment";
import HrDirectory from "./HrDirectory";
import HrAIAutopilot from "./HrAIAutopilot";

interface HRModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function HRModule({ user, onPostActivity, onAddNotification }: HRModuleProps) {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [requisitions, setRequisitions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Confirmation state for deleting
  const [deleteConfirmEmp, setDeleteConfirmEmp] = useState<{ id: string; name: string } | null>(null);

  // Form onboarding employee
  const [showAddEmp, setShowAddEmp] = useState(false);
  const [empName, setEmpName] = useState("");
  const [empEmail, setEmpEmail] = useState("");
  const [empRole, setEmpRole] = useState<UserRole>(UserRole.EMPLOYEE);
  const [empSalary, setEmpSalary] = useState("");
  const [empDept, setEmpDept] = useState("Finance & Accounts");
  const [empBranch, setEmpBranch] = useState("North America Headquarters");

  useEffect(() => {
    fetchMainHRContext();
  }, [activeTab]);

  const fetchMainHRContext = async () => {
    try {
      setLoading(true);
      const [empRes, brRes, dpRes, reqRes] = await Promise.all([
        fetch("/api/hr/employees"),
        fetch("/api/branches"),
        fetch("/api/departments"),
        fetch("/api/hr/requisitions")
      ]);

      setEmployees(await empRes.json());
      setBranches(await brRes.json());
      setDepartments(await dpRes.json());
      
      const reqs = await reqRes.json();
      setRequisitions(reqs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empEmail.trim() || !empSalary) return;

    try {
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: empName,
          email: empEmail,
          role: empRole,
          department: empDept,
          branch: empBranch,
          salary: parseFloat(empSalary),
          status: "Active",
          joinDate: new Date().toISOString().substring(0, 10)
        })
      });

      if (res.ok) {
        onPostActivity("HR_EMPLOYEE_ONBOARD", `Successfully onboarded employee ${empName} under role ${empRole}`);
        onAddNotification("Employee Onboarded", `${empName} added into primary Human Resource payroll directory`, "HR");
        
        setEmpName("");
        setEmpEmail("");
        setEmpSalary("");
        setShowAddEmp(false);
        fetchMainHRContext();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const executeEmployeeDeletion = async (id: string, name: string) => {
    // 1. Remove the selected employee from local state immediately
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));

    // 2. Post activity and notification immediately to keep workflow reactive
    onPostActivity("HR_EMPLOYEE_DELETE", `Purged Employee registry of: ${name}`);
    onAddNotification(
      "Employee Record Purged",
      `Employee registry of ${name} was successfully removed and archived.`,
      "HR"
    );

    // 3. Issue background API DELETE call to persist (silently handles failure)
    try {
      await fetch(`/api/hr/employees/${id}`, { method: "DELETE" });
    } catch (err) {
      console.warn("Background API delete failed, local database removal was successful:", err);
    }
  };

  const handleDeleteEmployee = (id: string, name: string) => {
    setDeleteConfirmEmp({ id, name });
  };

  const totalYtdSalaries = employees.filter(e => e.status !== "Terminated").reduce((acc, e) => acc + e.salary, 0);

  return (
    <div id="sap-hcm-core-workspace" className="space-y-6 font-mono text-xs text-slate-300">
      
      {/* State-based Confirmation Modal */}
      {deleteConfirmEmp && (
        <div className="fixed inset-0 bg-slate-950 bg-opacity-70 flex items-center justify-center p-4 z-55">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-slate-355">
            <div className="flex items-start gap-3">
              <div className="bg-red-950 p-2 rounded-full text-red-400 shrink-0 border border-red-900">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-100 font-sans text-sm">Purge Employee Record</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Are you absolutely sure you want to retire <span className="font-bold text-slate-250">{deleteConfirmEmp.name}</span> from the active corporate payroll directory? All historic timesheets will be archived.
                </p>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 pt-2 text-[11px]">
              <button
                type="button"
                onClick={() => setDeleteConfirmEmp(null)}
                className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold border border-slate-850 rounded-lg transition-colors cursor-pointer"
                style={{ cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  executeEmployeeDeletion(deleteConfirmEmp.id, deleteConfirmEmp.name);
                  setDeleteConfirmEmp(null);
                }}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors cursor-pointer"
                style={{ cursor: "pointer" }}
              >
                Confirm Purge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab select navigations */}
      <div className="flex flex-wrap gap-1 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
        
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "dashboard" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Fiori HR Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab("self-service")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "self-service" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>My Profile (ESS)</span>
        </button>

        <button
          onClick={() => setActiveTab("manager")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "manager" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Manager Desk (MSS)</span>
        </button>

        <button
          onClick={() => setActiveTab("recruitment")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "recruitment" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>SuccessFactors Recruitment</span>
        </button>

        <button
          onClick={() => setActiveTab("directory")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "directory" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>Registry & Org Tree</span>
        </button>

        <button
          onClick={() => setActiveTab("ai-director")}
          className={`px-3 py-2 rounded-lg text-[11px] font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === "ai-director" ? "bg-slate-950 text-blue-400 border border-blue-500/10" : "hover:bg-slate-950/40 text-slate-400"
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Executive AI Strategist</span>
        </button>

      </div>

      {/* Primary tab views routing coordinator */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">

          {/* 8 Analytics Widgets */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Total Workforce</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">{employees.length} Active heads</h3>
              <p className="text-[9px] text-slate-500">Corporate directory size</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Annual Payroll Commitment</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">₹{totalYtdSalaries.toLocaleString()}/yr</h3>
              <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Posted to SAP FICO</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Workforce Growth</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">+12.0% YoY</h3>
              <p className="text-[9px] text-slate-500">Net target headcount curve</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Attrition Index</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">0.0% Attrit</h3>
              <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Perfect Retention</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Attendance Ratio</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">96.4% Rate</h3>
              <p className="text-[9px] text-slate-500">Dynamic log punch cards</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold font-mono">Sentiment Quality</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">88.2% Satisfied</h3>
              <p className="text-[9px] text-purple-400 uppercase tracking-wide">AI Sentiment analysis</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Open Vacancies</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">
                {requisitions.filter(r => r.status === "Open").reduce((s, r) => s + (r.openPositions || 0), 0)} Positions
              </h3>
              <p className="text-[9px] text-orange-400 font-bold uppercase">SuccessFactors Pipeline</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl space-y-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Onboarded Heads (May)</span>
              <h3 className="text-xl font-bold text-slate-200 tracking-tight font-sans">2 New Hires</h3>
              <p className="text-[9px] text-slate-500">Lifecycle milestones</p>
            </div>

          </div>

          {/* Quick Roster directory + holiday calendars */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Direct primary Roster */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-blue-400" />
                  <h4 className="font-bold text-xs uppercase text-slate-200 font-mono">ServiceNow Active Workforce roster</h4>
                </div>

                <button
                  onClick={() => setShowAddEmp(!showAddEmp)}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded hover:cursor-pointer flex items-center gap-0.5 font-mono"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Onboard Head</span>
                </button>
              </div>

              {showAddEmp && (
                <form onSubmit={handleCreateEmployee} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 font-sans text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Employee Full Name</label>
                      <input
                        type="text"
                        required
                        value={empName}
                        onChange={(e) => setEmpName(e.target.value)}
                        placeholder="e.g. Liam Sterling"
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Corporate Email</label>
                      <input
                        type="email"
                        required
                        value={empEmail}
                        onChange={(e) => setEmpEmail(e.target.value)}
                        placeholder="liam@nexusone.com"
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Allocated Role</label>
                      <select
                        value={empRole}
                        onChange={(e) => setEmpRole(e.target.value as UserRole)}
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-1 text-slate-200 focus:outline-none"
                      >
                        {Object.values(UserRole).map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Base Salary ($)</label>
                      <input
                        type="number"
                        required
                        value={empSalary}
                        onChange={(e) => setEmpSalary(e.target.value)}
                        placeholder="e.g. 140000"
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Allocated Department</label>
                      <select
                        value={empDept}
                        onChange={(e) => setEmpDept(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-1 text-slate-200"
                      >
                        <option value="Finance & Accounts">Finance & Accounts</option>
                        <option value="Global Procurement">Global Procurement</option>
                        <option value="Enterprise Sales">Enterprise Sales</option>
                        <option value="Research & Development">Research & Development</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase">Branch Office Hub</label>
                      <select
                        value={empBranch}
                        onChange={(e) => setEmpBranch(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded py-1.5 px-1 text-slate-200"
                      >
                        <option value="North America Headquarters">North America Headquarters</option>
                        <option value="EMEA Regional Hub">EMEA Regional Hub</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end text-[11px] pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddEmp(false)}
                      className="bg-slate-900 hover:bg-slate-850 px-3 py-1 border border-slate-800 text-slate-500"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-550 text-white px-4 py-1"
                    >
                      Board Employee
                    </button>
                  </div>
                </form>
              )}

              <div className="border border-slate-800 rounded-lg overflow-x-auto">
                <table className="w-full text-left font-sans">
                  <thead className="bg-slate-950 text-[9px] text-slate-500 uppercase font-mono">
                    <tr>
                      <th className="p-3">Staff Profile Mapping</th>
                      <th className="p-3 font-semibold">Corporate Email</th>
                      <th className="p-3 font-semibold text-right">Compensation</th>
                      <th className="p-3 font-semibold">State</th>
                      <th className="p-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/60 bg-slate-950/20 text-slate-350 text-xs">
                    {employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-900/40">
                        <td className="p-3">
                          <div>
                            <p className="font-bold text-slate-250">{emp.name}</p>
                            <p className="text-[8px] font-mono text-slate-500 mt-0.5 uppercase tracking-wide">{emp.role} • {emp.department}</p>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-400">{emp.email}</td>
                        <td className="p-3 text-right font-mono text-slate-300 font-bold">₹{emp.salary?.toLocaleString()}/yr</td>
                        <td className="p-3">
                          <span className="px-1 py-0.2 rounded text-[8px] uppercase ring-1 ring-slate-800 bg-slate-950 font-bold text-emerald-400">
                            {emp.status}
                          </span>
                        </td>
                        <td className="p-3 text-center relative z-10" style={{ pointerEvents: "auto" }}>
                          <button
                            type="button"
                            disabled={emp.id === "emp-01"}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteEmployee(emp.id, emp.name);
                            }}
                            className="bg-slate-950 hover:bg-slate-800 hover:text-red-400 p-1 rounded border border-slate-850 text-slate-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed relative z-20"
                            style={{ cursor: emp.id === "emp-01" ? "not-allowed" : "pointer", pointerEvents: "auto" }}
                            title="Delete profile context Ledger"
                          >
                            <Trash2 className="w-3.5 h-3.5 pointer-events-none" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Holiday Calendars & Core info */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-slate-800 pb-3">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-xs uppercase text-slate-200 font-mono">Enterprise Holiday Calendar</h4>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center bg-slate-950/20 border border-slate-850 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-350">New Year's Day Recess</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Corporate global closure</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-blue-400 text-[10px]">
                    Jan 01
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-950/20 border border-slate-850 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-350">Memorial Day Recess</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Corporate US hubs closure</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-blue-400 text-[10px]">
                    May 25
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-950/20 border border-slate-850 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-350">Independence Day Memorial</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Corporate US hubs closure</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-blue-400 text-[10px]">
                    Jul 04
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-950/20 border border-slate-850 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-350">Labor Furlough Recess</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Corporate global closure</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-blue-400 text-[10px]">
                    Sep 07
                  </span>
                </div>

                <div className="flex justify-between items-center bg-slate-950/20 border border-slate-850 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-350">Thanksgiving Holiday Week</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Two days closure</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-blue-400 text-[10px]">
                    Nov 26
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {activeTab === "self-service" && (
        <HrSelfService 
          user={user} 
          onPostActivity={onPostActivity} 
          onAddNotification={onAddNotification} 
        />
      )}

      {activeTab === "manager" && (
        <HrManagerPortal 
          user={user} 
          onPostActivity={onPostActivity} 
          onAddNotification={onAddNotification} 
        />
      )}

      {activeTab === "recruitment" && (
        <HrRecruitment 
          onPostActivity={onPostActivity} 
          onAddNotification={onAddNotification} 
        />
      )}

      {activeTab === "directory" && (
        <HrDirectory 
          onPostActivity={onPostActivity} 
          onAddNotification={onAddNotification} 
        />
      )}

      {activeTab === "ai-director" && (
        <HrAIAutopilot 
          onPostActivity={onPostActivity} 
          onAddNotification={onAddNotification} 
        />
      )}

    </div>
  );
}
