/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  UserPlus, 
  Layers, 
  ArrowRight, 
  Plus, 
  Award, 
  Star, 
  FileText, 
  Mail, 
  Phone,
  Settings
} from "lucide-react";

interface HrRecruitmentProps {
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

const STAGES = ["Applied", "Screening", "Interview", "Assessment", "Offer", "Hired", "Rejected"];

export default function HrRecruitment({ onPostActivity, onAddNotification }: HrRecruitmentProps) {
  const [requisitions, setRequisitions] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Requisition Form state
  const [showAddReq, setShowAddReq] = useState(false);
  const [reqTitle, setReqTitle] = useState("");
  const [reqDept, setReqDept] = useState("Finance & Accounts");
  const [reqLoc, setReqLoc] = useState("Gurugram, HR");
  const [reqSalary, setReqSalary] = useState("₹140,000 - ₹185,000");
  const [reqOpenings, setReqOpenings] = useState("1");
  const [reqDesc, setReqDesc] = useState("");

  // Candidate Form state
  const [showAddCand, setShowAddCand] = useState(false);
  const [candName, setCandName] = useState("");
  const [candEmail, setCandEmail] = useState("");
  const [candPhone, setCandPhone] = useState("");
  const [candReqId, setCandReqId] = useState("");
  const [candNotes, setCandNotes] = useState("");

  // Direct Onboarding from Pipeline
  const [hiringOnboardTarget, setHiringOnboardTarget] = useState<any>(null);
  const [onboardSalary, setOnboardSalary] = useState("150000");
  const [onboardDept, setOnboardDept] = useState("Finance & Accounts");
  const [onboardBranch, setOnboardBranch] = useState("North America Headquarters");
  const [onboardRole, setOnboardRole] = useState("Employee");

  useEffect(() => {
    fetchRecruitmentData();
  }, []);

  const fetchRecruitmentData = async () => {
    try {
      setLoading(true);
      const [reqsRes, candsRes] = await Promise.all([
        fetch("/api/hr/requisitions"),
        fetch("/api/hr/candidates")
      ]);

      const reqs = await reqsRes.json();
      const cands = await candsRes.json();

      setRequisitions(reqs);
      setCandidates(cands);

      if (reqs.length > 0 && !candReqId) {
        setCandReqId(reqs[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequisition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim() || !reqDesc.trim()) return;

    try {
      const res = await fetch("/api/hr/requisitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: reqTitle,
          department: reqDept,
          location: reqLoc,
          status: "Open",
          salaryRange: reqSalary,
          description: reqDesc,
          openPositions: parseInt(reqOpenings),
          dateCreated: new Date().toISOString().substring(0, 10)
        })
      });

      if (res.ok) {
        onPostActivity("HR_REQ_CREATE", `Registered corporate job requisition for: ${reqTitle}`);
        onAddNotification("Job Requisition Issued", `Enterprise requisition docket for ${reqTitle} published.`, "HR");
        
        setReqTitle("");
        setReqDesc("");
        setShowAddReq(false);
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candName.trim() || !candEmail.trim() || !candReqId) return;

    const matchedReq = requisitions.find(r => r.id === candReqId);
    const reqTitle = matchedReq ? matchedReq.title : "Corporate Opening";

    try {
      const res = await fetch("/api/hr/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requisitionId: candReqId,
          requisitionTitle: reqTitle,
          name: candName,
          email: candEmail,
          phone: candPhone,
          status: "Applied",
          notes: candNotes,
          rating: 4,
          appliedDate: new Date().toISOString().substring(0, 10),
          resumeUrl: "",
          interviewDate: ""
        })
      });

      if (res.ok) {
        onPostActivity("HR_CANDIDATE_ADD", `Registered job candidate ${candName} for requisition ${reqTitle}`);
        onAddNotification("Candidate Registered", `${candName} added successfully to candidate intake dashboard.`, "HR");
        
        setCandName("");
        setCandEmail("");
        setCandPhone("");
        setCandNotes("");
        setShowAddCand(false);
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTransitionCandidate = async (candidate: any, nextStage: string) => {
    try {
      const res = await fetch(`/api/hr/candidates/${candidate.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...candidate, status: nextStage })
      });

      if (res.ok) {
        onPostActivity("HR_CAND_TRANSITION", `Candidate ${candidate.name} advanced to status: ${nextStage}`);
        onAddNotification("Candidate Advanced", `${candidate.name} shifted to ${nextStage} stage.`, "HR");
        
        // If candidate moved to Hired, pop a modal to board them as employee
        if (nextStage === "Hired") {
          setHiringOnboardTarget(candidate);
        }
        
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hiringOnboardTarget) return;

    try {
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: hiringOnboardTarget.name,
          email: hiringOnboardTarget.email,
          role: onboardRole,
          department: onboardDept,
          branch: onboardBranch,
          salary: parseFloat(onboardSalary),
          status: "Active",
          joinDate: new Date().toISOString().substring(0, 10)
        })
      });

      if (res.ok) {
        onPostActivity("HR_EMPLOYEE_BOARD_CANDIDATE", `Formally onboarded candidate ${hiringOnboardTarget.name} inside SAP HCM roster.`);
        onAddNotification("Onboard Roster Added", `${hiringOnboardTarget.name} logged inside primary active enterprise payroll directory`, "HR");
        
        setHiringOnboardTarget(null);
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500 font-mono text-xs">
        <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
        Acquiring Talent acquisition pipeline matrices...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Top action grid */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-bold text-sm text-slate-200 uppercase font-mono flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-orange-400" />
            SAP SuccessFactors Recruitment Hub
          </h3>
          <p className="text-slate-500 text-[10px] mt-0.5">MANAGE JOB OPENINGS, REQUISITIONS, AND FORMAL CORE APPLICANT FUNNELS</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddReq(!showAddReq)}
            className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs text-orange-400 px-3.5 py-1.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Requisition</span>
          </button>
          
          <button
            onClick={() => setShowAddCand(!showAddCand)}
            className="bg-orange-650 hover:bg-orange-650 hover:opacity-90 text-white text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Applicant</span>
          </button>
        </div>
      </div>

      {/* Requisition Form */}
      {showAddReq && (
        <form onSubmit={handleCreateRequisition} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 font-mono text-xs text-slate-300">
          <h4 className="font-bold text-slate-200 uppercase text-[10px] border-b border-slate-800 pb-2">Publish Job Requisition Opening</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Corporate Job Title</label>
              <input
                type="text"
                required
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                placeholder="e.g. S/4HANA Accounting Architect"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Target Department</label>
              <select
                value={reqDept}
                onChange={(e) => setReqDept(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1.5 text-slate-200"
              >
                <option value="Finance & Accounts">Finance & Accounts</option>
                <option value="Global Procurement">Global Procurement</option>
                <option value="Enterprise Sales">Enterprise Sales</option>
                <option value="Research & Development">Research & Development</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Corporate Location</label>
              <select
                value={reqLoc}
                onChange={(e) => setReqLoc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1.5 text-slate-200"
              >
                <option value="Gurugram, HR">Gurugram, HR</option>
                <option value="Pune, MH">Pune, MH</option>
                <option value="Bengaluru, KA">Bengaluru, KA</option>
                <option value="Mumbai, MH">Mumbai, MH</option>
                <option value="Chennai, TN">Chennai, TN</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Budgeted Target Salary Range</label>
              <input
                type="text"
                value={reqSalary}
                onChange={(e) => setReqSalary(e.target.value)}
                placeholder="e.g. ₹140,000 - ₹185,000"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Number of Open Positions</label>
              <input
                type="number"
                min="1"
                value={reqOpenings}
                onChange={(e) => setReqOpenings(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="text-[9px] text-slate-500 uppercase block mb-1">Requisition Objectives & Duties Description</label>
            <textarea
              required
              rows={3}
              value={reqDesc}
              onChange={(e) => setReqDesc(e.target.value)}
              placeholder="Detail required skills, key operational certifications, and project management scope..."
              className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setShowAddReq(false)}
              type="button"
              className="bg-slate-950 hover:bg-slate-850 px-4 py-1 text-xs border border-slate-800 text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-550 text-white font-medium px-5 py-1 text-xs rounded hover:cursor-pointer"
            >
              Publish Opening
            </button>
          </div>
        </form>
      )}

      {/* Candidate Registration Form */}
      {showAddCand && (
        <form onSubmit={handleCreateCandidate} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 font-mono text-xs text-slate-300">
          <h4 className="font-bold text-slate-200 uppercase text-[10px] border-b border-slate-800 pb-2">Register Applicant Docket Profile</h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Candidate Legal Name</label>
              <input
                type="text"
                required
                value={candName}
                onChange={(e) => setCandName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Corporate Contact Email</label>
              <input
                type="email"
                required
                value={candEmail}
                onChange={(e) => setCandEmail(e.target.value)}
                placeholder="john.doe@gmail.com"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase block mb-1">Telephone Phone</label>
              <input
                type="tel"
                value={candPhone}
                onChange={(e) => setCandPhone(e.target.value)}
                placeholder="+1-415-555-0155"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[9px] text-slate-500 block uppercase mb-1">Select Open Requisition Opening</label>
              <select
                value={candReqId}
                onChange={(e) => setCandReqId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-1 text-slate-300"
              >
                {requisitions.map(r => (
                  <option key={r.id} value={r.id}>{r.title} ({r.department})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 block uppercase mb-1">Sourcing Notes & Experience Highlights</label>
              <input
                type="text"
                value={candNotes}
                onChange={(e) => setCandNotes(e.target.value)}
                placeholder="E.g. 5+ years of SAP FICO ledger alignment. Strong communicator."
                className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-slate-300"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setShowAddCand(false)}
              type="button"
              className="bg-slate-950 hover:bg-slate-850 px-4 py-1 text-xs border border-slate-800 text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-550 text-white font-medium px-5 py-1 text-xs rounded hover:cursor-pointer"
            >
              Register Candidate
            </button>
          </div>
        </form>
      )}

      {/* Two section split: requisitions list & candidate dockets */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Requisitions List Tab */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 xl:col-span-1 space-y-4">
          <h4 className="font-bold text-xs uppercase text-slate-200 border-b border-slate-800 pb-2.5 font-mono">
            Enterprise Open Requisitions
          </h4>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {requisitions.map((r) => (
              <div key={r.id} className="bg-slate-950 border border-slate-850 p-3.5 rounded-lg text-xs font-mono space-y-3 hover:border-slate-700 transition-colors">
                <div>
                  <h5 className="font-bold text-slate-200">{r.title}</h5>
                  <p className="text-[9px] text-orange-400 font-bold mt-1 uppercase block">{r.department} • {r.location}</p>
                </div>

                <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                  {r.description}
                </p>

                <div className="border-t border-slate-850 pt-2.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Openings: <strong className="text-slate-300">{r.openPositions} Heads</strong></span>
                  <span className="font-bold text-slate-400">{r.salaryRange}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Talent Applicant pipeline docket */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 xl:col-span-2 space-y-4">
          <h4 className="font-bold text-xs uppercase text-slate-200 border-b border-slate-800 pb-2.5 font-mono">
            Applicant Stages Pipeline Docket
          </h4>

          <p className="text-slate-400 text-xs">
            Cycle or transition applicants sequentially. Moving to <strong className="text-emerald-400 uppercase font-mono">Hired</strong> immediately opens modern onboarding wizards.
          </p>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {candidates.map((c) => {
              const currentStageIdx = STAGES.indexOf(c.status);
              const isHiredOrRejected = c.status === "Hired" || c.status === "Rejected";

              return (
                <div key={c.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-xs font-mono space-y-3.5 hover:border-slate-800 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                      <h5 className="font-bold text-slate-200 text-sm">{c.name}</h5>
                      <p className="text-[9px] text-slate-500 mt-1">Requisition: <span className="text-slate-400">{c.requisitionTitle}</span></p>
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <span className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-bold border ${
                        c.status === "Hired" ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400" :
                        c.status === "Rejected" ? "bg-red-955/20 border-red-500/20 text-red-400" :
                        "bg-slate-900 border-slate-800 text-orange-400"
                      }`}>
                        Stage: {c.status}
                      </span>
                      
                      {/* Rating visual */}
                      <span className="text-yellow-500 flex items-center pr-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} className={`w-3 h-3 ${idx < c.rating ? "fill-yellow-500 text-yellow-500" : "text-slate-700"}`} />
                        ))}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-400 leading-tight">
                    <p className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-600" /> {c.email || "No email"}</p>
                    <p className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-600" /> {c.phone || "No phone"}</p>
                    <p className="sm:col-span-2 text-slate-450 italic mt-0.5 font-bold"><strong className="text-slate-500 uppercase not-italic block">Talent Notes:</strong> "{c.notes || "No sourcing commentary cataloged."}"</p>
                  </div>

                  {/* Transition actions */}
                  {!isHiredOrRejected && currentStageIdx !== -1 && (
                    <div className="border-t border-slate-850 pt-3 flex flex-wrap gap-1.5 justify-end">
                      <button
                        onClick={() => handleTransitionCandidate(c, "Rejected")}
                        className="bg-slate-900 hover:bg-slate-800 text-red-400 px-2 py-1 rounded border border-slate-800 text-[10px] hover:cursor-pointer transition-colors"
                      >
                        Reject Applicant
                      </button>

                      {currentStageIdx < STAGES.length - 2 && (
                        <button
                          onClick={() => handleTransitionCandidate(c, STAGES[currentStageIdx + 1])}
                          className="bg-orange-600/20 hover:bg-orange-600 text-orange-400 hover:text-white px-3 py-1 rounded border border-orange-500/20 text-[10px] font-bold flex items-center gap-1 hover:cursor-pointer transition-all"
                        >
                          <span>Advance to {STAGES[currentStageIdx + 1]}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Onboarding Dialog for Hired candidate */}
      {hiringOnboardTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <form onSubmit={handleConfirmOnboarding} className="bg-slate-950 border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 font-mono text-xs text-slate-300 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <div>
                <h4 className="font-bold text-emerald-400 uppercase tracking-wide">Candidate Boarding Wizard</h4>
                <p className="text-[9px] text-slate-500 uppercase mt-0.5">Formal onboarding authorization docket</p>
              </div>
              <button 
                type="button"
                onClick={() => setHiringOnboardTarget(null)} 
                className="text-slate-500 hover:text-white shadow-none text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-[11px] leading-relaxed space-y-1">
              <p>Candidate: <strong className="text-slate-100">{hiringOnboardTarget.name}</strong></p>
              <p>Allocated Email: <span className="text-blue-400 font-bold">{hiringOnboardTarget.email}</span></p>
              <p>Requisition Track: <span className="text-slate-400">{hiringOnboardTarget.requisitionTitle}</span></p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Assigned Department</label>
                <select
                  value={onboardDept}
                  onChange={(e) => setOnboardDept(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                >
                  <option value="Finance & Accounts">Finance & Accounts</option>
                  <option value="Global Procurement">Global Procurement</option>
                  <option value="Enterprise Sales">Enterprise Sales</option>
                  <option value="Research & Development">Research & Development</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] text-slate-500 block uppercase mb-1">Corporate Core Role</label>
                  <select
                    value={onboardRole}
                    onChange={(e) => setOnboardRole(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Finance Manager">Finance Manager</option>
                    <option value="Sales Manager">Sales Manager</option>
                    <option value="HR Manager">HR Manager</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] text-slate-500 block uppercase mb-1">Annual Core Salary ($)</label>
                  <input
                    type="number"
                    required
                    value={onboardSalary}
                    onChange={(e) => setOnboardSalary(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-2 text-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] text-slate-500 block uppercase mb-1">Branch Office Hub</label>
                <select
                  value={onboardBranch}
                  onChange={(e) => setOnboardBranch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded py-1 px-1 text-slate-300"
                >
                  <option value="North America Headquarters">North America Headquarters</option>
                  <option value="EMEA Regional Hub">EMEA Regional Hub</option>
                </select>
              </div>
            </div>

            <div className="text-[8.5px] text-slate-500 uppercase font-semibold text-center border-t border-slate-850 pt-2.5">
              Confirming boarding adds full employee records, unlocks clock shift and structures standard annual compensation contracts.
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setHiringOnboardTarget(null)}
                className="bg-slate-900 hover:bg-slate-850 px-4 py-1 text-xs border border-slate-800 text-slate-500"
              >
                Hold Onboarding
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-555 text-white font-bold px-5 py-1 text-xs rounded hover:cursor-pointer"
              >
                Authorize Boarding
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
