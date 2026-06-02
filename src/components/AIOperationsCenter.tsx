import React, { useState, useEffect } from "react";
import { User, UserRole } from "../types";
import {
  Zap,
  Check,
  X,
  Play,
  Pause,
  Plus,
  Trash2,
  RefreshCw,
  BarChart,
  FileText,
  User as UserIcon,
  ChevronRight,
  Info,
  ShieldAlert,
  Sliders,
  TrendingUp,
  Inbox,
  Package,
  Users2,
  List,
  Sparkles,
  Activity,
  History,
  AlertTriangle
} from "lucide-react";

interface AIOperationsCenterProps {
  user: User;
  postSystemActivity: (action: string, details: string) => Promise<void>;
  addNotification: (title: string, description: string, category: string) => Promise<void>;
}

export default function AIOperationsCenter({
  user,
  postSystemActivity,
  addNotification
}: AIOperationsCenterProps) {
  // Navigation inside Operations Dashboard
  const [activeSubTab, setActiveSubTab] = useState<"proposals" | "orchestrator" | "rules" | "scheduler" | "chronicle">("proposals");

  // State caches
  const [approvals, setApprovals] = useState<any[]>([]);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    successRate: 98,
    workflowPerformance: 96,
    approvedCount: 0,
    pendingCount: 0,
    totalProcessed: 0,
    historyCount: 0,
    activeRulesCount: 0
  });

  // Filters & Inputs
  const [filterExecutive, setFilterExecutive] = useState<string>("ALL");
  const [generating, setGenerating] = useState<boolean>(false);
  const [sweeping, setSweeping] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [id: string]: string }>({});

  // Scheduler Form
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskCron, setNewTaskCron] = useState("*/15 * * * *");
  const [newTaskExec, setNewTaskExec] = useState("AI CEO");

  // Orchestrator Builder State
  const [newWfName, setNewWfName] = useState("");
  const [newWfTrigger, setNewWfTrigger] = useState("inventory_low");
  const [wfSteps, setWfSteps] = useState<{ name: string; role: string; action: string }[]>([
    { name: "Initial Scan", role: "AI Operator", action: "Evaluate Sourcing Gaps" }
  ]);

  // Load telemetry on page mount
  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [appRes, wfRes, taskRes, rRes, hRes, aRes] = await Promise.all([
        fetch("/api/autonomous/approvals"),
        fetch("/api/autonomous/workflows"),
        fetch("/api/autonomous/tasks"),
        fetch("/api/autonomous/trigger-rules"),
        fetch("/api/autonomous/actionhistory"),
        fetch("/api/autonomous/analytics")
      ]);

      const [approvalsData, workflowsData, tasksData, rulesData, historyData, analyticsData] = await Promise.all([
        appRes.json(),
        wfRes.json(),
        taskRes.json(),
        rRes.json(),
        hRes.json(),
        aRes.json()
      ]);

      setApprovals(approvalsData || []);
      setWorkflows(workflowsData || []);
      setTasks(tasksData || []);
      setRules(rulesData || []);
      setHistory(historyData || []);
      setAnalytics(analyticsData || {
        successRate: 98,
        workflowPerformance: 96,
        approvedCount: 0,
        pendingCount: 0,
        totalProcessed: 0,
        historyCount: 0,
        activeRulesCount: 0
      });
    } catch (err) {
      console.error("Failed to load operations metrics dashboard", err);
    }
  };

  // Trigger manual background sweep rules evaluation
  const triggerBackgroundSweep = async () => {
    setSweeping(true);
    try {
      const res = await fetch("/api/autonomous/scan", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        await fetchMetadata();
        await postSystemActivity("AUTON_SWEEP", `Triggered corporate watchdog scan. New actions flagged: ${data.triggered}`);
        await addNotification("Sweep Complete", `Background rules sweep committed successfully.`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSweeping(false);
    }
  };

  // Generate strategic proposals utilizing Gemini
  const generateGeminiProposals = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/autonomous/recommendations/generate", { method: "POST" });
      if (res.ok) {
        await fetchMetadata();
        await postSystemActivity("AUTON_RECOMMEND_GEN", `Committed real-time Gemini recommendations audit loop.`);
        await addNotification("AI Insights Generated", `Coordinated strategic proposals registered by AI Executive board.`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  // Handle action decision (Approve / Decline)
  const handleDecide = async (id: string, decision: "APPROVED" | "REJECTED") => {
    const feedback = remarks[id] || `Delegated authority authorization signed off by ${user.name}.`;
    try {
      const res = await fetch(`/api/autonomous/approvals/${id}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, remarks: feedback })
      });
      if (res.ok) {
        // Clear remarks entry
        setRemarks(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        await fetchMetadata();
        await postSystemActivity(`AUTON_COMMIT`, `Authorized operational decision "${decision}" for node ${id}.`);
        await addNotification(`Proposal Processed`, `Proposal ${id} was marked ${decision.toLowerCase()} successfully.`, "AUTONOMOUS");
      } else {
        await addNotification("Authorization Error", `Could not authorize proposal ${id}.`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
      await addNotification("Network Error", `Failed to transmit decision for proposal ${id}.`, "AUTONOMOUS");
    }
  };

  // Toggle scheduler tasks Status
  const toggleTaskStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "DORMANT" : "ACTIVE";
    try {
      const res = await fetch(`/api/autonomous/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        await fetchMetadata();
        await postSystemActivity("TASK_TOGGLE", `Swapped scheduler watchdog ${id} status to ${nextStatus}.`);
        await addNotification("Task Monitor Toggled", `Watchdog ${id} status successfully set to ${nextStatus}.`, "AUTONOMOUS");
      } else {
        await addNotification("Toggle Failed", `Could not change status of watchdog ${id}.`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
      await addNotification("Network Error", `Failed to toggle status for watchdog ${id}.`, "AUTONOMOUS");
    }
  };

  // Delete scheduler tasks
  const deleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/autonomous/tasks/${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchMetadata();
        await postSystemActivity("TASK_DELETE", `Purged scheduler task node identity: ${id}.`);
        await addNotification("Watchdog Task Deleted", `Successfully deleted autonomous watchdog ${id}.`, "AUTONOMOUS");
      } else {
        await addNotification("Deletion Failed", `Unable to purge watchdog task ${id}.`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
      await addNotification("Network Error", `Failed to purge watchdog task ${id}.`, "AUTONOMOUS");
    }
  };

  // Create new scheduled task
  const createScheduledTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName) return;
    try {
      const res = await fetch("/api/autonomous/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTaskName, cron: newTaskCron, executive: newTaskExec })
      });
      if (res.ok) {
        setNewTaskName("");
        await fetchMetadata();
        await postSystemActivity("TASK_CREATE", `Registered custom cron watchdog daemon: ${newTaskName}.`);
        await addNotification("Task Scheduled", `New autonomous monitor "${newTaskName}" created.`, "AUTONOMOUS");
      } else {
        await addNotification("Scheduling Failed", `Unable to schedule task "${newTaskName}".`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
      await addNotification("Network Error", `Failed to schedule task "${newTaskName}".`, "AUTONOMOUS");
    }
  };

  // Add Step to custom workflow builder
  const addWfStep = () => {
    setWfSteps(prev => [...prev, { name: "", role: "AI CFO", action: "Review Costs" }]);
  };

  const removeWfStep = (index: number) => {
    setWfSteps(prev => prev.filter((_, idx) => idx !== index));
  };

  // Save custom trigger-to-approval workflow
  const saveWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWfName) return;
    try {
      // Collect approvers roles
      const approvers = Array.from(new Set(wfSteps.map(s => s.role.replace("AI ", ""))));
      const res = await fetch("/api/autonomous/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWfName,
          trigger: newWfTrigger,
          steps: wfSteps,
          approvers
        })
      });
      if (res.ok) {
        setNewWfName("");
        setWfSteps([{ name: "Initial Scan", role: "AI Operator", action: "Evaluate Sourcing Gaps" }]);
        await fetchMetadata();
        await postSystemActivity("WF_CREATE", `Constructed bespoke trigger-based process chain: ${newWfName}`);
        await addNotification("Workflow Registered", `Bespoke workflow chain "${newWfName}" configured in Org Matrix.`, "AUTONOMOUS");
      } else {
        await addNotification("Registration Failed", `Unable to save workflow "${newWfName}".`, "AUTONOMOUS");
      }
    } catch (err) {
      console.error(err);
      await addNotification("Network Error", `Network drop-out occurred while saving workflow "${newWfName}".`, "AUTONOMOUS");
    }
  };

  // Filter recommendations by AI role
  const filteredApprovals = approvals.filter(item => {
    if (filterExecutive === "ALL") return true;
    return item.requester === filterExecutive;
  });

  // Helper to map Executive icons
  const getRoleIcon = (req: string) => {
    if (req.includes("CEO")) return Sliders;
    if (req.includes("CFO")) return TrendingUp;
    if (req.includes("CHRO")) return Users2;
    if (req.includes("Procurement") || req.includes("Sourcing")) return Inbox;
    if (req.includes("Plant") || req.includes("COO")) return Package;
    return Sparkles;
  };

  return (
    <div id="ai-operations-center" className="flex-1 overflow-y-auto bg-gradient-to-br from-[#070514] via-[#0b0a23] to-[#04030b] p-8 text-slate-100 font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-indigo-950/40 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span className="text-xs font-semibold text-indigo-400 tracking-wider uppercase font-mono">Phase 11 Workspace</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">AI Operations Center</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Transitioning the corporative architecture from a traditional database application into an autonomous operating system using real-time triggers, rules, and executive authorization workflows.
          </p>
        </div>
        
        <div className="flex gap-3 shrink-0">
          <button
            onClick={triggerBackgroundSweep}
            disabled={sweeping}
            className="bg-indigo-950/50 hover:bg-indigo-950/80 border border-indigo-500/30 font-bold text-xs px-4 py-2.5 rounded-lg text-slate-200 transition-all flex items-center gap-2 active:scale-98 hover:cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${sweeping ? "animate-spin" : ""}`} />
            <span>{sweeping ? "Sweeping Watchdogs..." : "Scan Active Triggers"}</span>
          </button>
          
          <button
            onClick={generateGeminiProposals}
            disabled={generating}
            className="bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-650 hover:to-blue-650 text-white font-bold text-xs px-4  py-2.5 rounded-lg shadow-lg shadow-indigo-500/10 transition-all flex items-center gap-2 active:scale-98 hover:cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 text-white ${generating ? "animate-spin" : ""}`} />
            <span>{generating ? "Requesting Gemini..." : "Generate AI Proposals"}</span>
          </button>
        </div>
      </div>

      {/* Corporate Dashboard Analytics Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        <div className="bg-gradient-to-b from-indigo-950/20 to-black/30 border border-indigo-950/30 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-cyan-500/10 to-indigo-500/0 rounded-full blur-2xl" />
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none mb-1">Autonomous Execution Accuracy</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{analytics.successRate}%</span>
            <span className="text-xs text-green-400 font-semibold">↑ Compliance Secure</span>
          </div>
          <div className="w-full bg-indigo-950/60 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-1.5 rounded-full" style={{ width: `${analytics.successRate}%` }}></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Based on {analytics.totalProcessed} historical authorizations.</p>
        </div>

        <div className="bg-gradient-to-b from-indigo-950/20 to-black/30 border border-indigo-950/30 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-emerald-500/10 to-indigo-500/0 rounded-full blur-2xl" />
          <p className="text-[10px] font-bold text-teal-400 uppercase tracking-widest leading-none mb-1">Workflow Cycle Performance</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{analytics.workflowPerformance}%</span>
            <span className="text-xs text-teal-400 font-semibold">Optimal</span>
          </div>
          <div className="w-full bg-indigo-950/60 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-teal-500 to-cyan-400 h-1.5 rounded-full" style={{ width: `${analytics.workflowPerformance}%` }}></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">SAP S/4HANA middleware queue timing latency: 180ms</p>
        </div>

        <div className="bg-gradient-to-b from-indigo-950/20 to-black/30 border border-indigo-950/30 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-amber-500/10 to-indigo-500/0 rounded-full blur-2xl" />
          <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest leading-none mb-1">Active Triggers Status</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{analytics.activeRulesCount} Rules</span>
            <span className="text-xs text-amber-400 font-semibold">Active Watch</span>
          </div>
          <div className="w-full bg-indigo-950/60 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 to-orange-400 h-1.5 rounded-full" style={{ width: "100%" }}></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Scanning live inventory & cash accounts</p>
        </div>

        <div className="bg-gradient-to-b from-indigo-950/20 to-black/30 border border-indigo-950/30 p-5 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-fuchsia-500/10 to-indigo-500/0 rounded-full blur-2xl" />
          <p className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest leading-none mb-1">Outstanding Tasks In Action</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{analytics.pendingCount} Actionable</span>
            <span className="text-xs text-fuchsia-400 font-semibold">Requires Approval</span>
          </div>
          <div className="w-full bg-indigo-950/60 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-fuchsia-500 to-purple-400 h-1.5 rounded-full" style={{ width: `${Math.min(100, (analytics.pendingCount / (analytics.totalProcessed || 5)) * 100)}%` }}></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Requires secure executive credentials</p>
        </div>
      </div>

      {/* Action Tabs Menu */}
      <div className="flex items-center gap-1 border-b border-indigo-950/40 pb-px mb-8 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveSubTab("proposals")}
          className={`px-5 py-3 text-xs font-bold font-sans border-b-2 hover:cursor-pointer transition-all ${
            activeSubTab === "proposals"
              ? "border-indigo-500 text-white bg-indigo-950/20"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Proposals Lane ({approvals.filter(a => a.status === "PENDING").length})</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("orchestrator")}
          className={`px-5 py-3 text-xs font-bold font-sans border-b-2 hover:cursor-pointer transition-all ${
            activeSubTab === "orchestrator"
              ? "border-indigo-500 text-white bg-indigo-950/20"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5" />
            <span>Workflow Orchestrator</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("rules")}
          className={`px-5 py-3 text-xs font-bold font-sans border-b-2 hover:cursor-pointer transition-all ${
            activeSubTab === "rules"
              ? "border-indigo-500 text-white bg-indigo-950/20"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Watchdog Rules</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("scheduler")}
          className={`px-5 py-3 text-xs font-bold font-sans border-b-2 hover:cursor-pointer transition-all ${
            activeSubTab === "scheduler"
              ? "border-indigo-500 text-white bg-indigo-950/20"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5" />
            <span>Task Scheduler</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("chronicle")}
          className={`px-5 py-3 text-xs font-bold font-sans border-b-2 hover:cursor-pointer transition-all ${
            activeSubTab === "chronicle"
              ? "border-indigo-500 text-white bg-indigo-950/20"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <History className="w-3.5 h-3.5" />
            <span>Action Audit Chronicle</span>
          </div>
        </button>
      </div>

      {/* Render Sub Tabs */}
      
      {/* 1. AI PROPOSALS BOARD */}
      {activeSubTab === "proposals" && (
        <div id="autonomous-proposals-board" className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-indigo-950/10 p-4 border border-indigo-950/30 rounded-xl">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              <p className="text-xs text-slate-400 font-sans leading-tight">
                AI executives draft proposals using central parameters. Approve to execute dynamic ERP side-effects including database mutations, treasury allocations, and hiring logs.
              </p>
            </div>
            
            {/* Filter */}
            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Agent lane:</span>
              <select
                value={filterExecutive}
                onChange={(e) => setFilterExecutive(e.target.value)}
                className="bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-1.5 px-3 rounded-lg focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Executives</option>
                <option value="AI CEO">AI CEO (Strategic)</option>
                <option value="AI CFO">AI CFO (Treasury)</option>
                <option value="AI CHRO">AI CHRO (Talent)</option>
                <option value="AI COO">AI COO (Workflows)</option>
                <option value="AI CMO">AI CMO (Growth)</option>
                <option value="AI Procurement Director">AI Procurement</option>
                <option value="AI Plant Manager">AI Plant Manager</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredApprovals.length === 0 ? (
              <div className="col-span-2 text-center py-16 border border-dashed border-indigo-950/40 rounded-xl bg-black/10">
                <Sparkles className="w-8 h-8 text-indigo-500/40 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-300">No Proposals Registered</h4>
                <p className="text-xs text-slate-500 mt-1">There are no outstanding proposals for this executive lane.</p>
                <button
                  onClick={generateGeminiProposals}
                  disabled={generating}
                  className="mt-4 bg-indigo-950/40 hover:bg-indigo-950/80 text-indigo-400 border border-indigo-500/20 text-xs px-3.5 py-1.5 rounded-lg transition-all"
                >
                  Regenerate using Gemini
                </button>
              </div>
            ) : (
              filteredApprovals.map((item) => {
                const ItemIcon = getRoleIcon(item.requester);
                const isPending = item.status === "PENDING";
                
                return (
                  <div
                    key={item.id}
                    id={`proposal-card-${item.id}`}
                    className={`border rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all ${
                      item.status === "APPROVED"
                        ? "bg-green-950/5 border-green-500/20"
                        : item.status === "REJECTED"
                        ? "bg-red-950/5 border-red-500/20"
                        : "bg-[#0b0a23]/40 border-indigo-950/40 hover:border-indigo-500/20"
                    }`}
                  >
                    <div>
                      {/* Header info */}
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                            item.status === "APPROVED"
                              ? "bg-green-500/10 border-green-500/20 text-green-400"
                              : item.status === "REJECTED"
                              ? "bg-red-500/10 border-red-500/20 text-red-500"
                              : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                          }`}>
                            <ItemIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase font-mono">{item.type}</span>
                            <h4 className="text-xs font-bold text-slate-200 mt-px">{item.requester}</h4>
                          </div>
                        </div>

                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold font-mono tracking-wider border uppercase ${
                          item.status === "APPROVED"
                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                            : item.status === "REJECTED"
                            ? "bg-red-500/25 text-red-400 border-red-500/20"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse"
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Title & Body */}
                      <h3 className="text-sm font-bold text-white tracking-tight pt-1 leading-snug">{item.title}</h3>
                      <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed whitespace-pre-wrap">{item.details}</p>

                      {/* Technical Blueprint payload details */}
                      <div className="mt-4 bg-black/30 border border-indigo-950/40 p-3 rounded-lg">
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">System API Hook Parameters:</span>
                        <div className="mt-1.5 space-y-1 text-slate-300 font-mono text-[10px]">
                          <div><span className="text-slate-500">Action:</span> {item.payload?.action}</div>
                          {item.payload?.amount && (
                            <div><span className="text-slate-500">Reserved Cash:</span> ₹{item.payload?.amount?.toLocaleString()}</div>
                          )}
                          {item.payload?.role && (
                            <div><span className="text-slate-500">Hiring Target Role:</span> {item.payload?.role}</div>
                          )}
                          {item.payload?.vendorName && (
                            <div><span className="text-slate-500">Vendor Partner:</span> {item.payload?.vendorName}</div>
                          )}
                          <div><span className="text-slate-500">Enactment Block:</span> {item.payload?.details}</div>
                        </div>
                      </div>
                    </div>

                    {/* Action Panel */}
                    <div className="mt-5 pt-4 border-t border-indigo-950/40">
                      {isPending ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Add strategic verification remarks..."
                            value={remarks[item.id] || ""}
                            onChange={(e) => setRemarks({ ...remarks, [item.id]: e.target.value })}
                            className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-3.5 rounded-lg focus:outline-none focus:border-indigo-500"
                          />
                          
                          <div className="flex gap-2.5">
                            <button
                              onClick={() => handleDecide(item.id, "APPROVED")}
                              className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 hover:cursor-pointer text-white font-bold text-xs py-2 px-3 rounded-lg shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Authorize Execution</span>
                            </button>

                            <button
                              onClick={() => handleDecide(item.id, "REJECTED")}
                              className="bg-red-950/40 border border-red-500/20 text-red-400 hover:bg-red-950/80 hover:cursor-pointer font-bold text-xs py-2 px-3.5 rounded-lg transition-all"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between">
                          <span>Committed: {item.decidedAt ? new Date(item.decidedAt).toLocaleString() : "Audit Locked"}</span>
                          <span className="font-semibold text-slate-400">Owner: {user.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 2. WORKFLOW ORCHESTRATOR */}
      {activeSubTab === "orchestrator" && (
        <div id="autonomous-orchestrator-tab" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Built-in template checklist */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-lg font-bold text-white tracking-tight">Active Automation Chains & Policies</h3>
              
              <div className="space-y-4">
                {workflows.map((wf) => (
                  <div key={wf.id} className="bg-black/30 border border-indigo-950/30 rounded-xl p-5 shadow-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">{wf.name}</h4>
                        <p className="text-xs text-indigo-400 mt-1 font-mono uppercase">Trigger Event: {wf.trigger}</p>
                      </div>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 uppercase font-bold font-mono">
                        {wf.status}
                      </span>
                    </div>

                    {/* Step visualization */}
                    <div className="mt-4 pt-1 flex flex-col md:flex-row md:items-center gap-3">
                      {wf.steps?.map((step: any, idx: number) => (
                        <React.Fragment key={step.id}>
                          <div className="bg-indigo-950/40 border border-indigo-500/20 p-3 rounded-lg flex-1 min-w-0">
                            <span className="text-[8px] font-bold text-indigo-400 uppercase font-mono">Step {idx + 1}: {step.role}</span>
                            <h5 className="text-xs font-bold text-slate-200 mt-1 truncate">{step.name}</h5>
                            <p className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">{step.action}</p>
                          </div>
                          {idx < wf.steps.length - 1 && (
                            <ChevronRight className="w-4 h-4 text-slate-600 rotate-90 md:rotate-0 self-center" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="mt-4 pt-3 border-t border-indigo-950/20 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                      <span>Required Approvers: {wf.approvers?.join(" → ")}</span>
                      <span>Configured Actions Policy: Secure Digital Consent Required</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom workflow builder */}
            <div className="bg-[#0b0a23]/30 border border-indigo-950/40 p-5 rounded-xl shadow-lg h-fit">
              <div className="flex items-center gap-2 mb-4">
                <Plus className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Create Custom Policy Chain</h3>
              </div>
              
              <form onSubmit={saveWorkflow} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Process Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sourcing Capital Reservation"
                    value={newWfName}
                    onChange={(e) => setNewWfName(e.target.value)}
                    className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-3 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Trigger Event</label>
                  <select
                    value={newWfTrigger}
                    onChange={(e) => setNewWfTrigger(e.target.value)}
                    className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-2 rounded-lg focus:outline-none focus:border-indigo-500"
                  >
                    <option value="inventory_low">Inventory drops below 10,000 units (MM)</option>
                    <option value="attrition_high">Attrition risk exceeds 15% (HCM)</option>
                    <option value="revenue_decline">Profit Margin drops below 18% (FICO)</option>
                    <option value="manual">Manual Trigger Only</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-slate-400 font-semibold">Workflow Decisive Path (Steps)</label>
                    <button
                      type="button"
                      onClick={addWfStep}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 hover:cursor-pointer"
                    >
                      Add Step
                    </button>
                  </div>
                  
                  <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                    {wfSteps.map((step, idx) => (
                      <div key={idx} className="bg-black/20 p-2.5 border border-indigo-950/30 rounded-lg space-y-2 relative">
                        {wfSteps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeWfStep(idx)}
                            className="absolute top-2 right-2 text-slate-500 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        
                        <div>
                          <input
                            type="text"
                            required
                            placeholder="Step name (e.g. Audit Cost)"
                            value={step.name}
                            onChange={(e) => {
                              const updated = [...wfSteps];
                              updated[idx].name = e.target.value;
                              setWfSteps(updated);
                            }}
                            className="w-11/12 bg-black/40 border border-indigo-950/40 text-slate-200 text-[10px] py-1 px-2 rounded focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={step.role}
                            onChange={(e) => {
                              const updated = [...wfSteps];
                              updated[idx].role = e.target.value;
                              setWfSteps(updated);
                            }}
                            className="bg-black/40 border border-indigo-950/40 text-slate-200 text-[10px] py-1 px-1 rounded focus:outline-none focus:border-indigo-500"
                          >
                            <option value="AI CEO">AI CEO</option>
                            <option value="AI CFO">AI CFO</option>
                            <option value="AI COO">AI COO</option>
                            <option value="AI CHRO">AI CHRO</option>
                            <option value="AI MM Director">AI MM Director</option>
                            <option value="AI Plant Manager">AI Plant Manager</option>
                          </select>

                          <input
                            type="text"
                            required
                            placeholder="Action (e.g. Log Risk)"
                            value={step.action}
                            onChange={(e) => {
                              const updated = [...wfSteps];
                              updated[idx].action = e.target.value;
                              setWfSteps(updated);
                            }}
                            className="bg-black/40 border border-indigo-950/40 text-slate-200 text-[10px] py-1 px-2 rounded focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-650 hover:to-blue-650 hover:cursor-pointer text-white font-bold py-2 px-4 rounded-xl text-center shadow-lg transition-all"
                >
                  Publish Bespoke Policy
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* 3. WATCHDOG RULES */}
      {activeSubTab === "rules" && (
        <div id="automation-rules-view" className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Enterprise Watchdog Rules (MM/FICO/HCM Coupling)</h3>
              <p className="text-xs text-slate-400 mt-1">Operational rules monitoring key enterprise database indexes.</p>
            </div>
            
            <button
              onClick={triggerBackgroundSweep}
              className="bg-indigo-950 border border-indigo-500/20 text-indigo-400 text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 hover:bg-indigo-900/50 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Verify Real-Time Thresholds</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rules.map((rule) => {
              const isTriggered = rule.status === "TRIGGERED";
              return (
                <div key={rule.id} className={`bg-black/30 border p-5 rounded-xl flex flex-col justify-between ${
                  isTriggered ? "border-amber-500/40 bg-amber-950/5" : "border-indigo-950/30 hover:border-indigo-500/10"
                }`}>
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold font-mono tracking-wider border uppercase ${
                        isTriggered
                          ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                          : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                      }`}>
                        {rule.status}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">ID: {rule.id}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white tracking-tight mb-2">{rule.event}</h4>
                    
                    <div className="mt-4 grid grid-cols-2 gap-4 bg-indigo-950/10 p-3 rounded-lg text-slate-300 font-mono text-[11px] border border-indigo-950/20">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Telemetry</span>
                        <span className={`font-bold ${isTriggered ? "text-amber-400" : "text-white"}`}>{rule.countLabel}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Safety Limit</span>
                        <span className="font-bold text-slate-400">
                          {rule.operator === "LT" ? "<" : ">"} {rule.threshold.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-indigo-950/20 text-[10px] text-slate-400 font-sans flex items-center justify-between">
                    <span>Enacts Workflow: {rule.targetWorkflow}</span>
                    {isTriggered && (
                      <span className="text-amber-500 font-mono font-bold flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Action Flagged</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. TASK SCHEDULER */}
      {activeSubTab === "scheduler" && (
        <div id="task-scheduler-tab" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-bold text-white tracking-tight mb-4">Cron Watchdogs & Active Tasks</h3>
              
              <div className="bg-[#0b0a23]/25 border border-indigo-950/40 rounded-xl overflow-x-auto">
                <table className="w-full text-left font-sans text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-indigo-950/50 bg-black/20 text-slate-400">
                      <th className="p-3.5">Watchdog Task</th>
                      <th className="p-3.5">Cron Timing</th>
                      <th className="p-3.5">Assigned Agent</th>
                      <th className="p-3.5">Next Execution</th>
                      <th className="p-3.5">Accuracy</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => (
                      <tr key={task.id} className="border-b border-indigo-950/20 hover:bg-white/[0.02] transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-200">{task.name}</div>
                          <div className="text-[10px] text-slate-500">{task.id}</div>
                        </td>
                        <td className="p-3.5 font-mono">{task.cron}</td>
                        <td className="p-3.5 text-indigo-400 font-semibold">{task.executive}</td>
                        <td className="p-3.5 font-mono text-[11px] text-slate-400">{new Date(task.nextRun).toLocaleTimeString()}</td>
                        <td className="p-3.5 font-mono text-green-400">{task.successRate}%</td>
                        <td className="p-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => toggleTaskStatus(task.id, task.status)}
                              className={`p-1.5 rounded-lg border transition-all ${
                                task.status === "ACTIVE"
                                  ? "bg-teal-500/10 border-teal-500/20 text-teal-400 hover:bg-teal-500/20"
                                  : "bg-slate-500/10 border-slate-500/20 text-slate-400 hover:bg-slate-500/20"
                              }`}
                              title={task.status === "ACTIVE" ? "Pause Sweep" : "Resume Sweep"}
                            >
                              {task.status === "ACTIVE" ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="p-1.5 rounded-lg bg-red-950/10 border border-red-500/20 text-red-400 hover:bg-red-950/50 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Form */}
            <div className="bg-[#0b0a23]/30 border border-indigo-950/40 p-5 rounded-xl shadow-lg h-fit">
              <div className="flex items-center gap-2 mb-4">
                <Plus className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Schedule New Watchdog</h3>
              </div>
              
              <form onSubmit={createScheduledTask} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Process Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sales Margin Sweep Watchdog"
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-3 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Timing Schedule (Cron Notation)</label>
                  <input
                    type="text"
                    required
                    placeholder="*/15 * * * *"
                    value={newTaskCron}
                    onChange={(e) => setNewTaskCron(e.target.value)}
                    className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-3 rounded-lg font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsible AI Executive</label>
                  <select
                    value={newTaskExec}
                    onChange={(e) => setNewTaskExec(e.target.value)}
                    className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 text-xs py-2 px-2 rounded-lg focus:outline-none focus:border-indigo-500"
                  >
                    <option value="AI CEO">AI CEO (Strategic)</option>
                    <option value="AI CFO">AI CFO (Finance)</option>
                    <option value="AI COO">AI COO (Operations)</option>
                    <option value="AI CHRO">AI CHRO (HR Management)</option>
                    <option value="AI CMO">AI CMO (Market Growth)</option>
                    <option value="AI Procurement Director">AI Procurement</option>
                    <option value="AI Plant Manager">AI Plant Manager</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-650 hover:to-blue-650 hover:cursor-pointer text-white font-bold py-2 px-4 rounded-xl text-center shadow-lg transition-all"
                >
                  Schedule Watchdog
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* 5. ACTION CHRONICLE */}
      {activeSubTab === "chronicle" && (
        <div id="operations-action-chronicle" className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Autonomous Action Chronicle</h3>
              <p className="text-xs text-slate-400 mt-1">Central audit ledger syncing autonomous steps to Organizational Memory and Knowledge Graph.</p>
            </div>
            
            <button
              onClick={fetchMetadata}
              className="bg-indigo-950 border border-indigo-500/20 text-indigo-400 text-xs py-1.5 px-3 rounded-lg flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Log</span>
            </button>
          </div>

          <div className="bg-[#0b0a23]/25 border border-indigo-950/40 rounded-xl overflow-x-auto">
            <table className="w-full text-left font-sans text-xs border-collapse">
              <thead>
                <tr className="border-b border-indigo-950/50 bg-black/20 text-slate-400 font-bold font-mono uppercase tracking-wider text-[10px]">
                  <th className="p-3.5">Executed Event</th>
                  <th className="p-3.5">Assigned Lane</th>
                  <th className="p-3.5">Processing Time</th>
                  <th className="p-3.5">Consent Status</th>
                  <th className="p-3.5 font-mono text-right">Target Connection</th>
                </tr>
              </thead>
              <tbody>
                {history.map((log) => (
                  <tr key={log.id} className="border-b border-indigo-950/20 hover:bg-white/[0.01]">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-200">{log.taskName}</div>
                      <div className="text-[10px] text-slate-400 font-sans leading-relaxed mt-1">{log.details}</div>
                    </td>
                    <td className="p-3.5 font-semibold text-indigo-400">{log.executor}</td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-400">{new Date(log.time).toLocaleString()}</td>
                    <td className="p-3.5">
                      <span className={`text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full uppercase border ${
                        log.status === "EXECUTED"
                          ? "bg-green-500/10 text-green-400 border-green-500/20"
                          : "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {log.status === "EXECUTED" ? "VERIFIED" : "DECLINED"}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-[10px] text-slate-400 text-right">
                      <span className="bg-black/30 px-2 py-1 border border-indigo-950/60 rounded">
                        Knowledge_Graph::{log.id ? `AH_${log.id.slice(-4)}` : "GEN_TR"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
