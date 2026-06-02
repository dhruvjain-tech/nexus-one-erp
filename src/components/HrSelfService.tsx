/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Employee } from "../types";
import { 
  Clock, 
  Calendar, 
  FileText, 
  Award, 
  BookOpen, 
  Plus, 
  Printer, 
  Download, 
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion } from "motion/react";

interface HrSelfServiceProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function HrSelfService({ user, onPostActivity, onAddNotification }: HrSelfServiceProps) {
  const [employee, setEmployee] = useState<any>(null);
  const [attendances, setAttendances] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms states
  const [checkedInLog, setCheckedInLog] = useState<any>(null);
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveType, setLeaveType] = useState("Annual Leave");
  const [leaveReason, setLeaveReason] = useState("");
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);

  // Profile forms
  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");

  useEffect(() => {
    fetchSelfServiceData();
  }, [user.email]);

  const fetchSelfServiceData = async () => {
    try {
      setLoading(true);
      const [empRes, attRes, lvRes, payRes, crsRes, revRes] = await Promise.all([
        fetch("/api/hr/employees"),
        fetch("/api/hr/attendance"),
        fetch("/api/hr/leaves"),
        fetch("/api/hr/payrolls"),
        fetch("/api/hr/learning"),
        fetch("/api/hr/reviews")
      ]);

      const employees = await empRes.json();
      const matchedEmp = employees.find((e: Employee) => e.email.toLowerCase() === user.email.toLowerCase()) || {
        id: "emp-self",
        name: user.name,
        email: user.email,
        role: user.role,
        department: "General Executive",
        branch: "North America Headquarters",
        salary: 120000,
        status: "Active",
        joinDate: "2021-01-01",
        skills: ["S/4HANA Finance Integration", "Enterprise Strategy", "Strategic Vision"],
        certifications: ["SAP FICO Certified Professional", "Agile Product Lead"]
      };

      if (!matchedEmp.skills) matchedEmp.skills = ["HANA Deployment", "Strategic Architecture"];
      if (!matchedEmp.certifications) matchedEmp.certifications = ["Standard SAP Certified Specialist"];

      const allAtts = await attRes.json();
      const myAtts = allAtts.filter((a: any) => a.employeeId === matchedEmp.id);
      
      const todayString = new Date().toISOString().substring(0, 10);
      const todayClock = myAtts.find((a: any) => a.date === todayString);

      const allLvs = await lvRes.json();
      const myLvs = allLvs.filter((l: any) => l.employeeId === matchedEmp.id);

      const allPays = await payRes.json();
      const myPays = allPays.filter((p: any) => p.employeeId === matchedEmp.id);

      const allCrs = await crsRes.json();
      const allRevs = await revRes.json();
      const myRevs = allRevs.filter((r: any) => r.employeeId === matchedEmp.id);

      setEmployee(matchedEmp);
      setAttendances(myAtts);
      setCheckedInLog(todayClock || null);
      setLeaves(myLvs);
      setPayrolls(myPays);
      setCourses(allCrs);
      setReviews(myRevs);
    } catch (err) {
      console.error("Self service fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!employee) return;
    const todayStr = new Date().toISOString().substring(0, 10);
    const timeStr = new Date().toTimeString().substring(0, 8);

    try {
      const res = await fetch("/api/hr/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: employee.id,
          employeeName: employee.name,
          date: todayStr,
          checkIn: timeStr,
          checkOut: "",
          workedHours: 0,
          status: "Present"
        })
      });

      if (res.ok) {
        onPostActivity("HR_CLOCK_IN", `Employee ${employee.name} checked in at ${timeStr}`);
        onAddNotification("Attendance Logged", "You have check-in for work shift successfully.", "HR");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckOut = async () => {
    if (!checkedInLog) return;
    const timeStr = new Date().toTimeString().substring(0, 8);

    try {
      const res = await fetch(`/api/hr/attendance/${checkedInLog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...checkedInLog,
          checkOut: timeStr,
          workedHours: 8.5, // Standard shift hours calculated
        })
      });

      if (res.ok) {
        onPostActivity("HR_CLOCK_OUT", `Employee ${employee.name} checked out at ${timeStr}`);
        onAddNotification("Checked Out Successfully", "You have check-out of work shift. Total hours: 8.5", "HR");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd || !leaveReason) return;

    try {
      const res = await fetch("/api/hr/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: employee.id,
          employeeName: employee.name,
          startDate: leaveStart,
          endDate: leaveEnd,
          type: leaveType,
          reason: leaveReason,
          status: "Pending",
          approvedBy: ""
        })
      });

      if (res.ok) {
        onPostActivity("HR_LEAVE_REQUEST", `Leave request item submitted from ${leaveStart} to ${leaveEnd}`);
        onAddNotification("Leave Requested", `Leave request for ${leaveType} has been dispatched.`, "HR");
        setLeaveStart("");
        setLeaveEnd("");
        setLeaveReason("");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkill.trim() || !employee) return;
    const updatedSkills = [...(employee.skills || []), newSkill.trim()];
    
    try {
      const res = await fetch(`/api/hr/employees/${employee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...employee, skills: updatedSkills })
      });
      if (res.ok) {
        onPostActivity("HR_SKILL_ADD", `User added skill: ${newSkill.trim()}`);
        setNewSkill("");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCert = async () => {
    if (!newCert.trim() || !employee) return;
    const updatedCerts = [...(employee.certifications || []), newCert.trim()];
    
    try {
      const res = await fetch(`/api/hr/employees/${employee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...employee, certifications: updatedCerts })
      });
      if (res.ok) {
        onPostActivity("HR_CERT_ADD", `User added credentials: ${newCert.trim()}`);
        setNewCert("");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterCourse = async (courseId: string, courseTitle: string) => {
    if (!employee) return;
    try {
      const res = await fetch("/api/hr/learning/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learningId: courseId,
          employeeId: employee.id
        })
      });
      if (res.ok) {
        onPostActivity("HR_LEARNING_REGISTER", `Registered for corporate academy: ${courseTitle}`);
        onAddNotification("Course Registration Approved", `You have successfully enrolled in ${courseTitle}`, "HR");
        fetchSelfServiceData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !employee) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500 font-mono text-xs">
        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
        Synchronizing personal enterprise context registry...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* 2-Column Dashboard Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-start justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-200 tracking-tight font-sans">{employee.name}</h3>
              <p className="text-xs text-blue-400 mt-1 uppercase font-mono">{employee.role} • {employee.department}</p>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] bg-emerald-950 border border-emerald-500/20 text-emerald-400 uppercase font-mono">
              {employee.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Staff ID</strong> {employee.id}</p>
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Corporate Email</strong> {employee.email}</p>
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Allocated Branch Office</strong> {employee.branch}</p>
            </div>
            <div className="space-y-2">
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Assigned Manager</strong> Principal CEO Group</p>
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Join Date</strong> {employee.joinDate}</p>
              <p className="text-slate-400"><strong className="text-slate-500 font-mono text-[10px] uppercase block">Annual Base Compensation</strong> ₹{employee.salary?.toLocaleString()}/yr</p>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Skills */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-300 font-mono text-[11px] uppercase">My Competencies</h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {employee.skills?.map((sk: string, i: number) => (
                  <span key={i} className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-400 font-mono hover:text-slate-200">
                    {sk}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="E.g. Rust, Go"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none w-full"
                />
                <button
                  onClick={handleAddSkill}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded border border-slate-700 hover:cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Certifications */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-300 font-mono text-[11px] uppercase">Certifications & Credentials</h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {employee.certifications?.map((crt: string, idx: number) => (
                  <span key={idx} className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-blue-400 font-mono flex items-center gap-1">
                    <Award className="w-3 h-3 text-yellow-500" />
                    <span>{crt}</span>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="E.g. AWS Certified"
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none w-full"
                />
                <button
                  onClick={handleAddCert}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded border border-slate-700 hover:cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Time clock Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-300 border-b border-slate-800 pb-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <h4 className="font-bold text-xs uppercase tracking-wider font-mono">Dynamic Work Shift Clock</h4>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Log your daily shift hours to update standard corporate attendance reports and align monthly payroll base calculations.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg my-3 text-center space-y-2 font-mono">
            {checkedInLog ? (
              <div className="space-y-1">
                <p className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold flex items-center justify-center gap-1 animate-pulse">
                  <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full inline-block" />
                  Currently Clocked In
                </p>
                <h4 className="text-lg font-bold text-slate-200">{checkedInLog.checkIn}</h4>
                <p className="text-[9px] text-slate-500">Shift Date {checkedInLog.date}</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold text-center">
                  Clock Inactive
                </p>
                <h4 className="text-lg font-bold text-slate-400">-- : -- : --</h4>
                <p className="text-[9px] text-slate-500">Record your starting shift stamp</p>
              </div>
            )}
          </div>

          <div>
            {checkedInLog ? (
              <button
                onClick={handleCheckOut}
                disabled={checkedInLog.checkOut !== ""}
                className={`w-full py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center justify-center gap-1 hover:cursor-pointer transition-colors ${
                  checkedInLog.checkOut !== "" 
                    ? "bg-slate-950 border border-slate-850 text-slate-600 cursor-not-allowed" 
                    : "bg-red-650 hover:bg-red-600 text-white"
                }`}
              >
                <span>Check Out Shift</span>
              </button>
            ) : (
              <button
                onClick={handleCheckIn}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center justify-center gap-1 hover:cursor-pointer transition-colors"
              >
                <span>Check In Daily Shift</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Payslips & Leave Request Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Leave Requests & Balance */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">My Leaves & Furlough Records</h4>
          </div>

          {/* Quick balances */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-slate-950 border border-slate-830 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Annual Leave</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">18 Days</span>
              <span className="text-[7.5px] text-slate-600 block leading-tight">Remaining of 25</span>
            </div>
            <div className="bg-slate-950 border border-slate-830 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Sick Leave</span>
              <span className="text-sm font-bold text-blue-400 font-mono">8 Days</span>
              <span className="text-[7.5px] text-slate-600 block leading-tight">Paid Sick Allowance</span>
            </div>
            <div className="bg-slate-950 border border-slate-830 p-2.5 rounded-lg">
              <span className="text-[9px] text-slate-500 block uppercase font-mono">Parental / FMLA</span>
              <span className="text-sm font-bold text-purple-400 font-mono">12 Weeks</span>
              <span className="text-[7.5px] text-slate-600 block leading-tight">Standard Regulatory</span>
            </div>
          </div>

          {/* Form to request Leave */}
          <form onSubmit={handleRequestLeave} className="space-y-3 pt-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Submit Furlough Request</p>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={leaveStart}
                  onChange={(e) => setLeaveStart(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-xs text-slate-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={leaveEnd}
                  onChange={(e) => setLeaveEnd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-xs text-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-1.5 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Unpaid Furlough">Unpaid Furlough</option>
                  <option value="Professional Development">Professional Training</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Brief Reasoning</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Health checkup, Family travel"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-xs text-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-1.5 rounded text-xs hover:cursor-pointer transition-colors pt-2"
            >
              Dispatch Leave Application
            </button>
          </form>

          {/* Table history */}
          <div className="border-t border-slate-800/80 pt-4 space-y-2">
            <h5 className="font-bold text-[9px] text-slate-400 uppercase font-mono">My Leave Status History</h5>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[10px]">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-850 pb-1">
                    <th className="font-semibold py-1">Type</th>
                    <th className="font-semibold py-1">Duration Block</th>
                    <th className="font-semibold py-1">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {leaves.map((l, i) => (
                    <tr key={i} className="text-slate-400">
                      <td className="py-1.5 font-bold text-slate-300">{l.type}</td>
                      <td className="py-1.5">{l.startDate} to {l.endDate}</td>
                      <td className="py-1.5">
                        <span className={`px-1 rounded text-[8.5px] uppercase font-bold border ${
                          l.status === "Approved" ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400" :
                          l.status === "Pending" ? "bg-blue-955/20 border-blue-500/20 text-blue-400" : "bg-red-955/20 border-red-500/20 text-red-400"
                        }`}>
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {leaves.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-slate-600 italic">No submitted leave records on file.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Payslips Tracker */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <FileText className="w-4 h-4 text-blue-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Corporate Payslip Ledger (S/4HANA)</h4>
          </div>

          <p className="text-slate-400 text-xs">
            Review detailed salary disbursements, tax withholdings, progressive tax filings, and insurance calculations posted to SAP FICO Ledger database.
          </p>

          <div className="border border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-800">
            {payrolls.map((p, idx) => (
              <div key={idx} className="p-3 bg-slate-950/30 flex items-center justify-between text-xs font-mono">
                <div>
                  <p className="font-bold text-slate-200">{p.month} {p.year}</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">Disbursed on 28th via wire ledger</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-emerald-400">₹{p.netPay?.toLocaleString()} Net</span>
                  <button
                    onClick={() => setSelectedPayslip(p)}
                    className="bg-slate-900 hover:bg-slate-800 text-blue-400 hover:text-white px-2 py-1 rounded border border-slate-800 text-[10px] font-semibold hover:cursor-pointer"
                  >
                    View Docket
                  </button>
                </div>
              </div>
            ))}
            {payrolls.length === 0 && (
              <div className="p-8 text-center text-slate-600 italic font-mono text-[11px]">
                No corporate payslips generated for this staff card yet is available. Run HR payroll cycles to generate logs.
              </div>
            )}
          </div>

          {/* Performance goals and academy tracking */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-yellow-400" />
              <h5 className="font-bold text-xs uppercase text-slate-200 font-mono">Academic Courses Catalogue</h5>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {courses.slice(0, 2).map((c, i) => {
                const isRegistered = c.registeredEmployees?.includes(employee.id);
                return (
                  <div key={i} className="bg-slate-950 border border-slate-850 rounded p-2.5 flex items-center justify-between text-[11px] font-mono">
                    <div className="space-y-0.5 pr-4">
                      <p className="font-bold text-slate-300">{c.title}</p>
                      <p className="text-[9px] text-slate-500">{c.duration} duration • Cert: {c.certifications?.[0]}</p>
                    </div>
                    {isRegistered ? (
                      <span className="text-[9px] text-emerald-400 font-bold border border-emerald-500/10 bg-emerald-950/20 px-2 py-0.5 rounded">
                        Enrolled
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRegisterCourse(c.id, c.title)}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-bold px-2.5 py-1 rounded hover:cursor-pointer"
                      >
                        Enroll
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Payslip docket viewing dialog */}
      {selectedPayslip && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-950 border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 font-mono text-xs text-slate-300 relative shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <div>
                <h4 className="font-bold text-slate-100 uppercase tracking-wide">Nexus Conglomerate Inc.</h4>
                <p className="text-[9px] text-slate-500">PAYSLIP LEDGER - {selectedPayslip.month} {selectedPayslip.year}</p>
              </div>
              <button 
                onClick={() => setSelectedPayslip(null)} 
                className="text-slate-500 hover:text-white hover:cursor-pointer text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 text-[11px] bg-slate-900 border border-slate-850 p-3 rounded-lg leading-relaxed">
              <p className="flex justify-between"><span>Employee Name:</span> <strong className="text-slate-200">{selectedPayslip.employeeName}</strong></p>
              <p className="flex justify-between"><span>Employee Code:</span> <strong className="text-slate-200">{selectedPayslip.employeeId}</strong></p>
              <p className="flex justify-between"><span>Department:</span> <span className="text-slate-400">{employee.department}</span></p>
              <p className="flex justify-between"><span>Salary Currency:</span> <span className="text-slate-400">INR ($)</span></p>
            </div>

            <div className="space-y-2 border-b border-slate-850 pb-2">
              <h5 className="font-bold text-[9px] text-slate-500 uppercase">A. Remunerations (Credits)</h5>
              <p className="flex justify-between text-slate-300 pl-2"><span>1. Base Allocated Salary:</span> <strong className="text-slate-200">₹{selectedPayslip.baseSalary?.toLocaleString()}</strong></p>
              <p className="flex justify-between text-slate-300 pl-2"><span>2. Corporate Bonus / Allowances:</span> <strong className="text-slate-200">₹{selectedPayslip.bonus?.toLocaleString()}</strong></p>
            </div>

            <div className="space-y-2 border-b border-slate-850 pb-2">
              <h5 className="font-bold text-[9px] text-slate-500 uppercase">B. Statutory Deductions (Debits)</h5>
              <p className="flex justify-between text-slate-300 pl-2"><span>1. Federal Income Tax W/H:</span> <strong className="text-red-400">-${selectedPayslip.taxField?.toLocaleString()}</strong></p>
              <p className="flex justify-between text-slate-300 pl-2"><span>2. Benefit Deductions & Pension:</span> <strong className="text-red-400">-${selectedPayslip.deductions?.toLocaleString()}</strong></p>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded p-3 flex justify-between items-center text-sm">
              <span className="font-bold uppercase tracking-widest text-slate-400 text-xs text-left">C. Net Disbursed Pay:</span>
              <strong className="text-emerald-400 font-bold font-sans">₹{selectedPayslip.netPay?.toLocaleString()}</strong>
            </div>

            <div className="text-[8.5px] text-slate-500 text-center uppercase leading-normal">
              Verified by SAP S/4HANA Finance. Deposited directly to salary routing bank account. Transaction status: APPROVED C-PAYROLL-{selectedPayslip.month?.toUpperCase()}.
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  window.print();
                  onPostActivity("PAYSLIP_PRINT", `Printed payslip for ${selectedPayslip.month} ${selectedPayslip.year}`);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-xs px-3.5 py-1.5 rounded border border-slate-800 flex items-center gap-1.5 text-slate-300 hover:cursor-pointer font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Copy</span>
              </button>
              <button
                onClick={() => setSelectedPayslip(null)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4 py-1.5 rounded font-semibold hover:cursor-pointer"
              >
                Acknowledge Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
