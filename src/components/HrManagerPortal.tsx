/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Employee } from "../types";
import { 
  Users, 
  Calendar, 
  CreditCard, 
  Activity, 
  Check, 
  X, 
  AlertCircle, 
  ClipboardCheck,
  TrendingUp, 
  Plus,
  Server
} from "lucide-react";

interface HrManagerPortalProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function HrManagerPortal({ user, onPostActivity, onAddNotification }: HrManagerPortalProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<any[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // States for Review Form
  const [reviewEmplId, setReviewEmplId] = useState("");
  const [reviewScore, setReviewScore] = useState("85");
  const [reviewRating, setReviewRating] = useState("Meets Expectations");
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [reviewPromotion, setReviewPromotion] = useState("None");

  // Payroll execution variables
  const [runMonth, setRunMonth] = useState("May");
  const [runYear, setRunYear] = useState("2026");
  const [payrollReport, setPayrollReport] = useState<any>(null);
  const [runningPayroll, setRunningPayroll] = useState(false);

  useEffect(() => {
    fetchManagerPortalData();
  }, []);

  const fetchManagerPortalData = async () => {
    try {
      setLoading(true);
      const [empRes, lvRes, attRes, payRes] = await Promise.all([
        fetch("/api/hr/employees"),
        fetch("/api/hr/leaves"),
        fetch("/api/hr/attendance"),
        fetch("/api/hr/payrolls")
      ]);

      const empsData = await empRes.json();
      const leavesData = await lvRes.json();
      const attsData = await attRes.json();
      const paysData = await payRes.json();

      setEmployees(empsData);
      setPendingLeaves(leavesData.filter((l: any) => l.status === "Pending"));
      setAttendanceLogs(attsData);
      setPayrolls(paysData);

      if (empsData.length > 0 && !reviewEmplId) {
        setReviewEmplId(empsData[0].id);
      }
    } catch (err) {
      console.error("ManagerPortal fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveLeave = async (id: string, requesterName: string, leaveData: any) => {
    try {
      const res = await fetch(`/api/hr/leaves/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...leaveData, status: "Approved", approvedBy: user.name })
      });

      if (res.ok) {
        onPostActivity("HR_LEAVE_APPROVE", `Approved leave request for ${requesterName} from ${leaveData.startDate} to ${leaveData.endDate}`);
        onAddNotification("Leave Approved", `Furlough request for employee ${requesterName} was authorized.`, "HR");
        fetchManagerPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectLeave = async (id: string, requesterName: string, leaveData: any) => {
    try {
      const res = await fetch(`/api/hr/leaves/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...leaveData, status: "Rejected", approvedBy: user.name })
      });

      if (res.ok) {
        onPostActivity("HR_LEAVE_REJECT", `Rejected leave request for ${requesterName}`);
        onAddNotification("Leave Rejected", `Furlough request for employee ${requesterName} was denied.`, "HR");
        fetchManagerPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewFeedback.trim() || !reviewEmplId) return;

    const targetEmp = employees.find(emp => emp.id === reviewEmplId);
    if (!targetEmp) return;

    try {
      const res = await fetch("/api/hr/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: targetEmp.id,
          employeeName: targetEmp.name,
          reviewerId: "mgr-" + user.id,
          reviewerName: user.name,
          score: parseInt(reviewScore),
          rating: reviewRating,
          feedback: reviewFeedback,
          promotionRecommendation: reviewPromotion,
          dateReviewed: new Date().toISOString().substring(0, 10),
          period: "Q2 FY2026 Core Audit"
        })
      });

      if (res.ok) {
        onPostActivity("HR_PERFORMANCE_REVIEW", `Submitted core evaluation audits for employee ${targetEmp.name}`);
        onAddNotification("Performance Review Dispatched", `Performance evaluation posted successfully for ${targetEmp.name}. Score: ${reviewScore}`, "HR");
        setReviewFeedback("");
        fetchManagerPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunGlobalPayroll = async () => {
    try {
      setRunningPayroll(true);
      const res = await fetch("/api/hr/payrolls/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: runMonth,
          year: runYear
        })
      });

      if (res.ok) {
        const report = await res.json();
        setPayrollReport(report);
        
        onPostActivity("HR_PAYROLL_RUN", `Executed company payroll accounting ledger run for ${runMonth} ${runYear}`);
        onAddNotification("Company Payroll Processed", `Payroll and withholding tax posting executed. Posted ${report.totalExpensePosted.toLocaleString()} INR to SAP FICO general ledger.`, "HR");
        fetchManagerPortalData();
      }
    } catch (err) {
      console.error("Payroll run failed", err);
    } finally {
      setRunningPayroll(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500 font-mono text-xs">
        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
        Processing Manager authorizations ledger...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Grid: Triage Leaves & Global Payroll Execution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Leave requests approvals pipeline */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Triage Leaves Pending Authorizations</h4>
          </div>

          <p className="text-slate-400 text-xs">
            Review and triage team leave requests. Actions immediately edit the Furlough Ledger status and send notifications to applicants.
          </p>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {pendingLeaves.map((l) => (
              <div key={l.id} className="bg-slate-950 border border-slate-850 p-3 rounded-lg text-xs font-mono space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-slate-200">{l.employeeName}</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Staff Code {l.employeeId}</p>
                  </div>
                  <span className="px-1.5 py-0.2 bg-blue-952/30 border border-blue-500/10 rounded text-blue-400 text-[9px] uppercase font-bold">
                    {l.type}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] leading-tight text-slate-450">
                  <p><strong>Timeline:</strong> {l.startDate} to {l.endDate}</p>
                  <p><strong>Reason:</strong> {l.reason}</p>
                </div>

                <div className="flex gap-2 justify-end border-t border-slate-850 pt-2 text-[11px]">
                  <button
                    onClick={() => handleRejectLeave(l.id, l.employeeName, l)}
                    className="bg-slate-900 hover:bg-slate-800 text-red-400 hover:text-white px-2.5 py-1 rounded border border-slate-800 flex items-center gap-1 hover:cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Deny</span>
                  </button>
                  <button
                    onClick={() => handleApproveLeave(l.id, l.employeeName, l)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded flex items-center gap-1 font-semibold hover:cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Authorize</span>
                  </button>
                </div>
              </div>
            ))}

            {pendingLeaves.length === 0 && (
              <div className="p-8 border border-dashed border-slate-800 text-center rounded-xl text-slate-600 italic text-[11px] font-mono">
                Workforce check success. Zero leave authorizations require active triage review.
              </div>
            )}
          </div>
        </div>

        {/* SAP FICO Integrated Payroll Posting */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <CreditCard className="w-4 h-4 text-blue-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">SAP FICO Integrated Payroll Ledger</h4>
          </div>

          <p className="text-slate-400 text-xs">
            Calculate gross salaries, progressive federal tax brackets withholdings, benefit deductibles and **post total expense dockets instantly into FICO accounting transactions.**
          </p>

          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3 font-mono text-xs">
            <p className="text-[10px] font-bold uppercase text-slate-500">Global Ledger Payroll Calculation Parameters</p>
            
            <div className="grid grid-cols-2 gap-3 pb-1">
              <div>
                <label className="text-[9px] text-slate-600 uppercase block mb-1">Target Payroll Month</label>
                <select
                  value={runMonth}
                  onChange={(e) => setRunMonth(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                >
                  <option value="May">May - Q2 Period</option>
                  <option value="June">June - Q2 Period</option>
                  <option value="July">July - Q3 Period</option>
                  <option value="August">August - Q3 Period</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] text-slate-600 uppercase block mb-1">Accounting Year</label>
                <select
                  value={runYear}
                  onChange={(e) => setRunYear(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                >
                  <option value="2026">2026 Financial</option>
                  <option value="2027">2027 Financial</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleRunGlobalPayroll}
              disabled={runningPayroll}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-xs font-semibold hover:cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Server className="w-3.5 h-3.5" />
              <span>{runningPayroll ? "Executing calculations & posting..." : "Post & Execute Global Payroll"}</span>
            </button>
          </div>

          {payrollReport && (
            <div className="bg-slate-950 border border-emerald-500/20 p-3.5 rounded-lg text-xs font-mono space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold border-b border-slate-850 pb-1.5">
                <Check className="w-4 h-4 text-emerald-400" />
                <p className="uppercase text-[10px] tracking-wide">Journal Execution Complete</p>
              </div>
              <div className="space-y-1 text-slate-400 text-[11px] leading-relaxed">
                <p className="flex justify-between"><span>Processed Staff Records:</span> <strong className="text-slate-200">{payrollReport.processedCount} Active Members</strong></p>
                <p className="flex justify-between"><span>Disbursed Base & bonuses:</span> <strong className="text-slate-200">₹{payrollReport.totalExpensePosted?.toLocaleString()} INR</strong></p>
                <p className="flex justify-between"><span>Posted FICO Ledger Ref ID:</span> <strong className="text-blue-400">{payrollReport.ficoJournalEntry?.id}</strong></p>
                <p className="flex justify-between"><span>FICO Category Mapping:</span> <span className="text-slate-400">{payrollReport.ficoJournalEntry?.category}</span></p>
              </div>
              <p className="text-[8.5px] text-slate-500 uppercase font-bold text-center pt-1.5 border-t border-slate-850">
                Direct integration posted. Balance sheet balances aligned.
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Evaluate Performance Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Sponsor/Submit evaluation form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-1 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <ClipboardCheck className="w-4 h-4 text-yellow-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Evaluate Staff & Promote</h4>
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-3 font-mono text-xs">
            <div>
              <label className="text-[9px] text-slate-500 block uppercase mb-1">Select Employee Staff</label>
              <select
                value={reviewEmplId}
                onChange={(e) => setReviewEmplId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1 text-slate-300 focus:outline-none"
              >
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Performance Score (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={reviewScore}
                  onChange={(e) => setReviewScore(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-300 text-center"
                />
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Corporate Promotion Rec</label>
                <select
                  value={reviewPromotion}
                  onChange={(e) => setReviewPromotion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1 text-slate-300"
                >
                  <option value="None">None</option>
                  <option value="Promote to Senior Level">Promote to Senior Level</option>
                  <option value="Recommend Accelerated track">High Potential Fast Track</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 block uppercase mb-1">Rating Category Assessment</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1 text-slate-300 focus:outline-none"
              >
                <option value="Outstanding Performer">Outstanding Performer (90-100)</option>
                <option value="Exceeds Expectations">Exceeds Expectations (80-89)</option>
                <option value="Meets Expectations">Meets Expectations (70-79)</option>
                <option value="Needs Improvement">Needs Improvement (&lt; 70)</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 block uppercase mb-1">Executive Commentary Feedback</label>
              <textarea
                required
                rows={3}
                placeholder="Detail core operational strengths, objectives progress, and department performance indicators..."
                value={reviewFeedback}
                onChange={(e) => setReviewFeedback(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-300 focus:outline-none placeholder-slate-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-650 hover:bg-yellow-600 text-slate-900 font-bold py-2 rounded hover:cursor-pointer transition-colors"
            >
              Post Evaluation Core Ledger
            </button>
          </form>
        </div>

        {/* Attendance Shifts monitoring */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Activity className="w-4 h-4 text-blue-400" />
            <h4 className="font-bold text-xs uppercase text-slate-200 tracking-wider font-mono">Workforce Daily Time Clock Tracking</h4>
          </div>

          <p className="text-slate-400 text-xs">
            Review live punch cards and completed shifts from corporate employee terminals. Track overtime balances and active hours.
          </p>

          <div className="overflow-x-auto rounded-lg border border-slate-850 max-h-[300px] overflow-y-auto">
            <table className="w-full text-left font-mono text-[10px]">
              <thead className="bg-slate-950 text-slate-400 uppercase">
                <tr>
                  <th className="p-2.5 font-semibold">Staff Identity</th>
                  <th className="p-2.5 font-semibold">Shift Date</th>
                  <th className="p-2.5 font-semibold">Clock In / Out</th>
                  <th className="p-2.5 font-semibold text-right">Total Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60 bg-slate-900/10">
                {attendanceLogs.map((a, i) => (
                  <tr key={i} className="hover:bg-slate-950/20 text-slate-400">
                    <td className="p-2.5 font-bold text-slate-300">{a.employeeName}</td>
                    <td className="p-2.5">{a.date}</td>
                    <td className="p-2.5">{a.checkIn} — {a.checkOut || <span className="text-emerald-400 animate-pulse font-bold">On Active Shift</span>}</td>
                    <td className="p-2.5 text-right font-bold text-slate-300">{a.workedHours > 0 ? `${a.workedHours}h` : "—"}</td>
                  </tr>
                ))}
                {attendanceLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-600 italic">No daily workforce check-ins logged today.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
