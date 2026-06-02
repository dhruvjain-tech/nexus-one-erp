/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Users,
  Video,
  Vote,
  CheckSquare,
  AlertTriangle,
  Send,
  Plus,
  Calendar,
  TrendingUp,
  Coins,
  RefreshCw,
  Sliders,
  Clipboard,
  Activity,
  FileText,
  UserCheck,
  Building,
  Heart,
  ChevronRight,
  User
} from "lucide-react";
import {
  User as AppUser,
  AIExecutive,
  BoardMeeting,
  BoardRecommendation,
  BoardDecision,
  BoardTask,
  BoardRisk,
  BoardMessage
} from "../types";

interface AIBoardRoomProps {
  user: AppUser;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

type TabType = "executives" | "meetings" | "decisions" | "tasks" | "risks" | "command-center";

export default function AIBoardRoom({ user, onPostActivity, onAddNotification }: AIBoardRoomProps) {
  // Navigation
  const [activeSubTab, setActiveSubTab] = useState<TabType>("executives");

  // Server Data
  const [executives, setExecutives] = useState<AIExecutive[]>([]);
  const [meetings, setMeetings] = useState<BoardMeeting[]>([]);
  const [recommendations, setRecommendations] = useState<BoardRecommendation[]>([]);
  const [decisions, setDecisions] = useState<BoardDecision[]>([]);
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [risks, setRisks] = useState<BoardRisk[]>([]);
  
  // Loading & State variables
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedExecId, setSelectedExecId] = useState<string>("ceo");
  const [execPromptText, setExecPromptText] = useState<string>("");
  const [isConsulting, setIsConsulting] = useState<boolean>(false);
  const [consultationReply, setConsultationReply] = useState<string>("");

  // Schedule Meeting Dialog state
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [newMeetingTitle, setNewMeetingTitle] = useState<string>("");
  const [newMeetingTopic, setNewMeetingTopic] = useState<string>("");
  const [newMeetingDate, setNewMeetingDate] = useState<string>("");
  const [newMeetingTime, setNewMeetingTime] = useState<string>("");

  // Propose Decision Dialog state
  const [showDecisionModal, setShowDecisionModal] = useState<boolean>(false);
  const [newDecisionTitle, setNewDecisionTitle] = useState<string>("");
  const [newDecisionDesc, setNewDecisionDesc] = useState<string>("");

  // Assign Task Dialog state
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState<string>("");
  const [newTaskDesc, setNewTaskDesc] = useState<string>("");
  const [newTaskAssignee, setNewTaskAssignee] = useState<string>("AI CEO Sarah");
  const [newTaskPriority, setNewTaskPriority] = useState<"Low" | "Medium" | "High" | "Critical">("High");
  const [newTaskDueDate, setNewTaskDueDate] = useState<string>("");

  // Active meeting running state (Sequential debate animation)
  const [runningMeetingId, setRunningMeetingId] = useState<string | null>(null);
  const [currentDebateIndex, setCurrentDebateIndex] = useState<number>(-1);
  const [debatingMessages, setDebatingMessages] = useState<BoardMessage[]>([]);
  const [runningStage, setRunningStage] = useState<"idle" | "intro" | "debating" | "minutes" | "finished">("idle");
  const debateContainerRef = useRef<HTMLDivElement>(null);

  // Task Update states
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [updatedProgress, setUpdatedProgress] = useState<number>(0);
  const [updatedStatus, setUpdatedStatus] = useState<"Unassigned" | "Pending" | "In Progress" | "Completed">("In Progress");
  const [taskLogText, setTaskLogText] = useState<string>("");

  // Command Center Queries
  const [centerPrompt, setCenterPrompt] = useState<string>("");
  const [centerAnswer, setCenterAnswer] = useState<string>("");
  const [isLoadingAnswer, setIsLoadingAnswer] = useState<boolean>(false);

  // Initial Fetch Setup
  const fetchData = async () => {
    try {
      setRefreshing(true);
      const res = await fetch("/api/board/data");
      if (res.ok) {
        const data = await res.json();
        setExecutives(data.executives || []);
        setMeetings(data.meetings || []);
        setRecommendations(data.recommendations || []);
        setDecisions(data.decisions || []);
        setTasks(data.tasks || []);
        setRisks(data.risks || []);
      }
    } catch (err) {
      console.error("AI boardroom sync anomaly: ", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Scroll active debate chat feed down
  useEffect(() => {
    if (debateContainerRef.current) {
      debateContainerRef.current.scrollTop = debateContainerRef.current.scrollHeight;
    }
  }, [debatingMessages, currentDebateIndex, runningStage]);

  // Actions
  const handleScheduleMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeetingTitle || !newMeetingTopic || !newMeetingDate || !newMeetingTime) return;

    try {
      const res = await fetch("/api/board/meetings/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newMeetingTitle,
          topic: newMeetingTopic,
          date: newMeetingDate,
          time: newMeetingTime
        })
      });

      if (res.ok) {
        onPostActivity("SCHEDULE_MEETING", `Scheduled AI Executive Synchronicity agenda: ${newMeetingTitle}`);
        onAddNotification("AI Boardroom", `Board synchronicity meeting scheduled: "${newMeetingTitle}"`, "INFO");
        fetchData();
        setShowScheduleModal(false);
        setNewMeetingTitle("");
        setNewMeetingTopic("");
        setNewMeetingDate("");
        setNewMeetingTime("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleProposeDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDecisionTitle || !newDecisionDesc) return;

    try {
      const res = await fetch("/api/board/decisions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newDecisionTitle,
          description: newDecisionDesc,
          proposedBy: user.name,
          proposedRole: user.role
        })
      });

      if (res.ok) {
        onPostActivity("PROPOSED_BOARD_DECISION", `Proposed strategic enterprise ballot: ${newDecisionTitle}`);
        onAddNotification("Decision Ballot Generated", `Sourced proposal "${newDecisionTitle}" is active.`, "SUCCESS");
        fetchData();
        setShowDecisionModal(false);
        setNewDecisionTitle("");
        setNewDecisionDesc("");
      } else {
        onAddNotification("Ballot Error", "Failed to submit board decision proposal.", "DANGER");
      }
    } catch (e) {
      console.error(e);
      onAddNotification("Network Error", "Unable to transmit board decision proposal.", "DANGER");
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    try {
      const res = await fetch("/api/board/tasks/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDesc,
          assignedTo: newTaskAssignee,
          department: "Operations",
          priority: newTaskPriority,
          dueDate: newTaskDueDate
        })
      });

      if (res.ok) {
        onPostActivity("BOARD_TASK_ASSIGN", `Assigned automated directive: ${newTaskTitle} to ${newTaskAssignee}`);
        onAddNotification("Directive Assigned", `Task "${newTaskTitle}" dispatched to ${newTaskAssignee}.`, "SUCCESS");
        fetchData();
        setShowTaskModal(false);
        setNewTaskTitle("");
        setNewTaskDesc("");
        setNewTaskDueDate("");
      } else {
        onAddNotification("Assignment Failed", "Failed to delegate task directive.", "DANGER");
      }
    } catch (e) {
      console.error(e);
      onAddNotification("Network Error", "Unable to transmit delegate directive.", "DANGER");
    }
  };

  // Run Meeting Sequentially (Animates debate message by message to feel real and interesting!)
  const handleRunMeeting = async (meetingId: string) => {
    try {
      setRunningMeetingId(meetingId);
      setRunningStage("intro");
      setDebatingMessages([]);
      setCurrentDebateIndex(-1);

      // Trigger the backend meeting run first
      const res = await fetch("/api/board/meetings/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId })
      });

      if (!res.ok) {
        setRunningStage("idle");
        setRunningMeetingId(null);
        alert("Failed to trigger boardroom simulation. Please try again.");
        return;
      }

      const body = await res.json();
      const updatedMeeting = body.meeting as BoardMeeting;
      const fullMessages = updatedMeeting.discussions || [];

      // Start animate loop
      setTimeout(() => {
        setRunningStage("debating");
        let idx = 0;
        
        const interval = setInterval(() => {
          if (idx < fullMessages.length) {
            setDebatingMessages(prev => [...prev, fullMessages[idx]]);
            setCurrentDebateIndex(idx);
            idx++;
          } else {
            clearInterval(interval);
            // Finish debate, show final results and minutes
            setRunningStage("minutes");
            onPostActivity("EXECUTED_COUNCIL_SESSION", `Executed AI board boardroom debate metrics: ${updatedMeeting.title}`);
            onAddNotification("AI Boardroom", `Board sync completed with minutes drafted for: "${updatedMeeting.title}"`, "SUCCESS");
            fetchData();
          }
        }, 3200); // speed of debate transition
      }, 2000);

    } catch (err) {
      console.error(err);
      setRunningStage("idle");
      setRunningMeetingId(null);
    }
  };

  // Cast standard board vote
  const handleCastVote = async (decisionId: string, optionName: string) => {
    try {
      const res = await fetch("/api/board/decisions/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decisionId,
          optionName,
          voterId: user.name
        })
      });

      if (res.ok) {
        onPostActivity("BOARD_BALLOT_CAST", `Casted operational vote: ${optionName} for registry item.`);
        onAddNotification("Vote Cast Successfully", `Your ballot for ${optionName} was registered in ledger.`, "SUCCESS");
        fetchData();
      } else {
        const errorBody = await res.json();
        onAddNotification("Voting Blocked", errorBody.error || "Could not cast your vote.", "DANGER");
      }
    } catch (e) {
      console.error(e);
      onAddNotification("Network Error", "Could not connect to ballot engine.", "DANGER");
    }
  };

  // Implementpassed ballot
  const handleAdoptDecision = async (decisionId: string) => {
    try {
      const res = await fetch("/api/board/decisions/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decisionId })
      });

      if (res.ok) {
        onPostActivity("BOARD_DECISION_ADOPTED", "Formally approved and adopted board direct mandate.");
        onAddNotification("Decision Adopted", "The Board's mandate is approved and active in policies index.", "SUCCESS");
        fetchData();
      } else {
        onAddNotification("Adoption Failed", "Failed to adopt the Board decision.", "DANGER");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", "Unable to transmit adoption command.", "DANGER");
    }
  };

  // Direct consultation form
  const handleConsultExec = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!execPromptText || isConsulting) return;

    try {
      setIsConsulting(true);
      setConsultationReply("");

      const exec = executives.find(ex => ex.id === selectedExecId);
      const targetName = exec ? exec.name : "AI Board Executive";

      const res = await fetch("/api/board/command-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Direct question for ${targetName}: "${execPromptText}"`
        })
      });

      if (res.ok) {
        const data = await res.json();
        setConsultationReply(data.text);
        onPostActivity("CONSULTED_EXECUTIVE", `Consulted ${targetName} directly regarding enterprise vectors.`);
      } else {
        setConsultationReply("The executive is currently busy calculating matrix indexes. Please try again.");
      }
    } catch (e) {
      console.error(e);
      setConsultationReply("Connection interrupted while reaching executive sandbox.");
    } finally {
      setIsConsulting(false);
    }
  };

  // Command Center Query Box
  const handleAskCommandCenter = async (customPrompt?: string) => {
    const activeText = customPrompt || centerPrompt;
    if (!activeText || isLoadingAnswer) return;

    try {
      setIsLoadingAnswer(true);
      setCenterAnswer("");
      if (!customPrompt) setCenterPrompt(""); // clear manual bar

      const res = await fetch("/api/board/command-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activeText })
      });

      if (res.ok) {
        const data = await res.json();
        setCenterAnswer(data.text);
        onPostActivity("CMD_BOARD_QUERY", `Asked Autonomous Executive Matrix: "${activeText.substring(0, 45)}..."`);
      } else {
        setCenterAnswer("Command pipeline timed out. Attempting cluster telemetry reload.");
      }
    } catch (e) {
      console.error(e);
      setCenterAnswer("Strategic query line disrupted.");
    } finally {
      setIsLoadingAnswer(false);
    }
  };

  // Mitigate risk score
  const handleMitigateRisk = async (riskId: string, title: string) => {
    try {
      const res = await fetch("/api/board/risks/mitigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riskId })
      });

      if (res.ok) {
        onPostActivity("RISK_MITIGATE_INIT", `Initiated board emergency plan for: ${title}`);
        onAddNotification("Risk Mitigated", `Emergency action deployed. Score reduced for: ${title}`, "WARNING");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Task Updates
  const handleUpdateTaskStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) return;

    try {
      const res = await fetch("/api/board/tasks/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: selectedTaskId,
          status: updatedStatus,
          progress: updatedProgress,
          logText: taskLogText
        })
      });

      if (res.ok) {
        onPostActivity("TASK_PROGRESS_UPDATE", `Board Task updated: ID ${selectedTaskId} -> ${updatedStatus} (${updatedProgress}%)`);
        onAddNotification("Directive State Reset", `Task progress updated to ${updatedProgress}% (${updatedStatus}).`, "SUCCESS");
        fetchData();
        setSelectedTaskId(null);
        setTaskLogText("");
      } else {
        onAddNotification("Task Update Failed", "Failed to update task metrics.", "DANGER");
      }
    } catch (e) {
      console.error(e);
      onAddNotification("Network Error", "Unable to transmit task status update.", "DANGER");
    }
  };

  const getExecutiveLabel = (id: string) => {
    switch (id) {
      case "ceo": return "AI CEO Sarah";
      case "cfo": return "AI CFO Marcus";
      case "coo": return "AI COO Blake";
      case "cto": return "AI CTO Victor";
      case "chro": return "AI CHRO Evelyn";
      case "cmo": return "AI CMO David";
      case "cro": return "AI CRO Beatrice";
      case "procurement": return "AI Procurement Arthur";
      case "plant": return "AI Plant Supt Miller";
      default: return "AI Executive";
    }
  };

  const currentExec = executives.find(ex => ex.id === selectedExecId);

  // Loading indicator screen
  if (loading) {
    return (
      <div id="loading" className="flex flex-col items-center justify-center min-h-[450px] p-12 bg-white rounded-2xl border border-slate-100 shadow-sm animate-pulse">
        <Sparkles className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <p className="text-sm font-bold font-sans text-slate-800">Interrogating Cognitive ERP Core Parameters...</p>
        <p className="text-xs text-slate-400 mt-1 font-mono">Initializing virtual matrix nodes</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12">
      
      {/* Module Title Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-950/50 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-900/40 px-2 py-0.5 rounded border border-indigo-500/20">Phase 7 Integration</span>
          </div>
          <h2 className="text-2xl font-bold font-sans text-white tracking-tight">AI Autonomous Executive Boardroom</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            A collaborative executive sync environment transforming digital enterprise data insights into actionable board directives. Direct and run strategic meetings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="bg-indigo-900/30 hover:bg-indigo-850/40 text-indigo-300 hover:text-white px-4 py-2 text-xs font-semibold rounded-xl border border-indigo-500/20 shadow-md flex items-center gap-2 transition-all hover:cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Re-syncing Cluster..." : "Force Sync Matrix"}</span>
          </button>

          {activeSubTab === "meetings" && (
            <button
              onClick={() => setShowScheduleModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-2 transition-all active:scale-98 hover:cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Board Sync</span>
            </button>
          )}

          {activeSubTab === "decisions" && (
            <button
              onClick={() => setShowDecisionModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-2 transition-all active:scale-98 hover:cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Propose Ballot</span>
            </button>
          )}

          {activeSubTab === "tasks" && (
            <button
              onClick={() => setShowTaskModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-2 transition-all active:scale-98 hover:cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Board Directive</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Subtabs of Boardroom */}
      <div className="flex border-b border-slate-200 bg-white/50 backdrop-blur p-1 rounded-xl gap-1">
        {[
          { id: "executives", label: "Executive Council Seats", icon: Users },
          { id: "meetings", label: "Board room Syncs", icon: Video },
          { id: "decisions", label: "Decision Registry", icon: Vote },
          { id: "tasks", label: "Delegation Tracker", icon: CheckSquare },
          { id: "risks", label: "Enterprise Risk Center", icon: AlertTriangle },
          { id: "command-center", label: "Strategic Advice Center", icon: Sparkles }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSubTab(tab.id as TabType);
                setConsultationReply("");
                setExecPromptText("");
              }}
              className={`flex-1 min-w-[124px] py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all hover:cursor-pointer ${
                isActive
                  ? "bg-white text-indigo-950 font-bold border border-slate-200/80 shadow-sm"
                  : "text-slate-500 hover:text-indigo-950 hover:bg-white/30"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-600" : ""}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main viewport panels */}
      <div className="min-h-[400px]">
        
        {/* SUBTAB 1: AI EXECUTIVE COUNCIL SEATS */}
        {activeSubTab === "executives" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* Left: Interactive Board Circular Table Blueprint */}
            <div className="lg:col-span-2 bg-slate-950 border border-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center text-white relative min-h-[480px] shadow-xl">
              <div className="absolute top-4 left-4 flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Virtual Desk Plan</span>
                <span className="text-xs text-indigo-400 font-sans font-semibold">Seat Map Index Parameters</span>
              </div>

              {/* Graphical Circular Table Ring */}
              <div className="w-80 h-80 rounded-full border border-indigo-950/80 flex items-center justify-center relative bg-gradient-to-b from-indigo-950/20 to-black/40 shadow-inner mt-8">
                {/* Table Solid center */}
                <div className="w-48 h-48 rounded-full bg-gradient-to-b from-slate-900 to-indigo-950 flex flex-col items-center justify-center border border-indigo-500/20 shadow-2xl relative">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.12)_0%,transparent_70%)] animate-pulse" />
                  <Activity className="w-6 h-6 text-indigo-500 animate-pulse mb-1.5" />
                  <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-bold">N1 Board Desk</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Autonomous Stream</span>
                </div>

                {/* Chairs mapped around the desk */}
                {executives.map((exec, idx) => {
                  const angle = (idx * 360) / executives.length;
                  const radian = (angle * Math.PI) / 180;
                  const x = Math.cos(radian) * 128; // radius
                  const y = Math.sin(radian) * 128; // radius
                  const isSelected = selectedExecId === exec.id;

                  return (
                    <button
                      key={exec.id}
                      onClick={() => {
                        setSelectedExecId(exec.id);
                        setConsultationReply("");
                        setExecPromptText("");
                      }}
                      style={{
                        position: 'absolute',
                        transform: `translate(${x}px, ${y}px)`
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-xl relative transition-all border shadow-lg hover:scale-110 active:scale-95 hover:cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-400 ring-4 ring-indigo-500/30 scale-105 z-10 text-white"
                          : "bg-slate-900 border-slate-800 text-slate-300"
                      }`}
                      title={`${exec.role}: ${exec.name}`}
                    >
                      <span className="absolute -top-1 -right-1 text-[9px] font-mono bg-indigo-950 text-indigo-400 border border-indigo-950 px-1 rounded-full scale-90">
                        {idx + 1}
                      </span>
                      <span>{exec.avatar}</span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom seats guidelines */}
              <p className="text-[10px] text-slate-500 font-mono mt-8 leading-none">
                Select an executive capsule chair node to inspect focus parameters and query sandboxes.
              </p>
            </div>

            {/* Right: Selected Member profile & Consultation workspace */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              {currentExec ? (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  {/* Executive Identity Profile */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border shadow-sm ${currentExec.color}`}>
                        {currentExec.avatar}
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-wider font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200">
                          {currentExec.department}
                        </span>
                        <h3 className="text-lg font-bold font-sans text-slate-900">{currentExec.name}</h3>
                        <p className="text-xs font-semibold text-indigo-600 font-sans">{currentExec.role}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Operational Focus Core</h4>
                      <p className="text-xs font-semibold text-slate-800">{currentExec.focus}</p>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Autonomous Bio Profile</h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">{currentExec.bio}</p>
                    </div>
                  </div>

                  {/* Consult Directly Workspace */}
                  <div className="pt-4 border-t border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <h4 className="text-xs font-bold text-slate-900">Direct Advisor Sandbox Consultation</h4>
                    </div>

                    <form onSubmit={handleConsultExec} className="space-y-2">
                      <div className="relative">
                        <input
                          type="text"
                          value={execPromptText}
                          onChange={(e) => setExecPromptText(e.target.value)}
                          placeholder={`Ask ${currentExec.name.split(" ").slice(-1)[0]} a tactical question...`}
                          className="w-full bg-slate-50/80 border border-slate-200/80 rounded-xl px-4 py-2.5 pr-10 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                        />
                        <button
                          type="submit"
                          className="absolute right-2 top-2 text-indigo-600 hover:text-indigo-800 focus:outline-none hover:cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>

                    {/* Results / Feedback */}
                    <AnimatePresence mode="wait">
                      {isConsulting && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center animate-pulse">
                          <p className="text-xs text-indigo-600 font-sans font-bold">Interrogating Cognitive Index Matrices...</p>
                        </div>
                      )}

                      {!isConsulting && consultationReply && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-2 select-text"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs">{currentExec.avatar}</span>
                            <span className="text-[10px] font-bold text-indigo-950 uppercase">{currentExec.name} Responds:</span>
                          </div>
                          <p className="text-xs text-indigo-900 leading-relaxed font-semibold italic">"{consultationReply}"</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-center text-slate-400">
                  Select an executive node structure.
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 2: BOARD ROOM SYNCS */}
        {activeSubTab === "meetings" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Visual Live Sequential Debate Arena */}
            {runningMeetingId && (
              <div className="bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden flex flex-col h-[520px] shadow-2xl relative text-white">
                <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                    <span className="text-xs font-bold uppercase tracking-wider text-red-400">LIVE COGNITIVE SYNCHRONICITY FEED</span>
                  </div>
                  <button
                    onClick={() => {
                      setRunningStage("idle");
                      setRunningMeetingId(null);
                    }}
                    className="text-[10px] font-bold text-slate-400 hover:text-white bg-slate-800 border border-slate-700 px-2 py-1 rounded"
                  >
                    Disconnect Feed
                  </button>
                </div>

                {/* Discussions Feed area */}
                <div ref={debateContainerRef} className="flex-1 p-6 overflow-y-auto space-y-4 bg-black/20">
                  {runningStage === "intro" && (
                    <div className="h-full flex flex-col items-center justify-center space-y-3">
                      <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                      <p className="text-sm font-semibold text-slate-300">Assembling Council Boardroom Workspace...</p>
                      <p className="text-[11px] text-slate-500">Retrieving operational parameters, LEDGER_MARGIN and SKU quantities.</p>
                    </div>
                  )}

                  {runningStage !== "intro" && debatingMessages.map((msg, idx) => {
                    const isUser = msg.senderId === "user";
                    const exec = executives.find(e => e.id === msg.senderId);
                    const avBg = exec ? exec.color : "bg-indigo-900 text-white";

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-start gap-3 max-w-2xl"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl shrink-0 border border-slate-800 ${avBg}`}>
                          {msg.avatar || "👤"}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-200">{msg.senderName}</span>
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest leading-none bg-slate-900 px-1.5 py-0.5 rounded border border-slate-850">
                              {msg.senderRole}
                            </span>
                          </div>
                          <div className="bg-slate-900/90 border border-slate-850/80 rounded-2xl px-4 py-2.5 text-xs text-slate-300 leading-relaxed font-sans shadow-md">
                            {msg.text}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {runningStage === "debating" && (
                    <div className="flex items-center gap-2 text-indigo-400 pl-14 py-2">
                      <Activity className="w-4 h-4 animate-bounce" />
                      <span className="text-[11px] font-semibold tracking-wider uppercase animate-pulse">
                        Executive Member is responding...
                      </span>
                    </div>
                  )}

                  {/* Run Minutes/Conclusions when finished of debate */}
                  {runningStage === "minutes" && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl space-y-4 shadow-xl mt-6 select-text"
                    >
                      <div className="flex items-center gap-2 pb-2 border-b border-indigo-950">
                        <FileText className="w-5 h-5 text-indigo-400" />
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Consolidated Meeting Minutes Drafting</h4>
                      </div>

                      <p className="text-xs text-indigo-200/90 leading-relaxed font-semibold italic">
                        {meetings.find(m => m.id === runningMeetingId)?.minutes}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {/* Action items generated */}
                        <div className="space-y-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-300">Formulated Action Directives</h5>
                          <div className="space-y-1.5">
                            {meetings.find(m => m.id === runningMeetingId)?.actionItems.map(act => (
                              <div key={act.id} className="bg-indigo-950/40 p-2.5 rounded-lg border border-indigo-900 flex items-center justify-between text-xs">
                                <span className="font-semibold text-indigo-100">{act.title}</span>
                                <span className="text-[9px] bg-indigo-900 border border-indigo-800 text-indigo-300 px-1.5 rounded uppercase font-bold">
                                  {act.assignedTo.split(" ").slice(-1)[0]}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Voting shares */}
                        <div className="space-y-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-amber-400">Board Consensus Splits</h5>
                          <div className="space-y-1.5">
                            {meetings.find(m => m.id === runningMeetingId)?.votes.map((vt, vIdx) => (
                              <div key={vIdx} className="bg-amber-950/20 p-2.5 rounded-lg border border-amber-900/30 text-xs flex flex-col gap-1">
                                <div className="flex justify-between items-center text-amber-200 font-semibold">
                                  <span className="truncate">{vt.option}</span>
                                  <span className="font-mono bg-amber-900/40 px-1.5 rounded">{vt.votesCount} Votes</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {vt.castedBy.map(c => (
                                    <span key={c} className="text-[8px] bg-slate-900 text-slate-400 px-1 rounded uppercase font-semibold">
                                      {c}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* Default Meetings Schedule Card grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {meetings.map((meet) => {
                const isCompleted = meet.status === "Completed";
                return (
                  <div
                    key={meet.id}
                    className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400 font-bold">{meet.id.toUpperCase()}</span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          isCompleted
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}>
                          {meet.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold font-sans text-slate-800 line-clamp-1">{meet.title}</h3>
                      <p className="text-xs text-slate-500 font-semibold font-sans line-clamp-2">Topic: {meet.topic}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-50 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {meet.date}
                        </span>
                        <span>{meet.time}</span>
                      </div>

                      {/* Attendee indicators */}
                      <div className="flex gap-1.5 items-center">
                        <Users className="w-3.5 h-3.5 text-slate-400 mr-1" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Attendees Council</span>
                      </div>

                      {/* Runs or Views minutes of completed syncs */}
                      {isCompleted ? (
                        <button
                          onClick={() => {
                            setRunningMeetingId(meet.id);
                            setRunningStage("minutes");
                            setDebatingMessages(meet.discussions || []);
                          }}
                          className="w-full bg-slate-50 text-indigo-950 font-bold border border-slate-200 hover:border-indigo-300 py-2 text-xs rounded-xl text-center flex items-center justify-center gap-1.5 transition-all hover:cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Review Debate Minutes</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRunMeeting(meet.id)}
                          className="w-full bg-indigo-650 hover:bg-indigo-500 text-white font-bold py-2 text-xs rounded-xl text-center flex items-center justify-center gap-1.5 transition-all shadow shadow-indigo-600/10 hover:cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5 animate-pulse" />
                          <span>Launch Live Cognitive Sync</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUBTAB 3: DECISION BALLOT REGISTRY */}
        {activeSubTab === "decisions" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Split layout (Active Ballot card vs History / Drafts) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left & center: List decisions */}
              <div className="lg:col-span-2 space-y-4">
                {decisions.map((dec) => {
                  const totalVotes = dec.votedOptions.reduce((acc, o) => acc + o.votesCount, 0);
                  const isVoting = dec.status === "Voting";
                  const isPassed = dec.status === "Passed";
                  const isImplemented = dec.status === "Implemented";

                  return (
                    <div key={dec.id} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400 font-bold">{dec.id.toUpperCase()}</span>
                            <span className="text-[10px] text-slate-500 font-semibold">Proposed on {dec.createdDate}</span>
                          </div>
                          <h3 className="text-base font-bold font-sans text-slate-800">{dec.title}</h3>
                          <p className="text-xs text-slate-500 font-semibold leading-relaxed font-sans">{dec.description}</p>
                        </div>

                        {/* Status Label */}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          isImplemented
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : isPassed
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}>
                          {dec.status}
                        </span>
                      </div>

                      {/* Vote statistics or Ballot casts */}
                      <div className="pt-4 border-t border-slate-50 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-500 uppercase tracking-wider">Balloting Allocation</span>
                          <span className="font-mono text-slate-600 font-bold">{totalVotes} Votes Registered</span>
                        </div>

                        {/* Bidding bars */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {dec.votedOptions.map((opt, optIdx) => {
                            const percent = totalVotes > 0 ? Math.round((opt.votesCount / totalVotes) * 100) : 0;
                            const isVotedByUser = opt.castedBy.some(c => c.toLowerCase() === user.name.toLowerCase());

                            return (
                              <div
                                key={optIdx}
                                className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all ${
                                  isVotedByUser
                                    ? "bg-indigo-50/40 border-indigo-200"
                                    : "bg-slate-50/50 border-slate-150"
                                }`}
                              >
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-semibold text-slate-800 truncate pr-2">{opt.option}</span>
                                  <span className="font-mono font-bold text-slate-650">{opt.votesCount} Shares ({percent}%)</span>
                                </div>

                                {/* Progress indicators */}
                                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                  <div
                                    style={{ width: `${percent}%` }}
                                    className="bg-indigo-600 h-1.5 rounded-full"
                                  />
                                </div>

                                {/* Casters label */}
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {opt.castedBy.map(voter => (
                                    <span key={voter} className="text-[8px] font-sans font-bold uppercase bg-slate-200/60 text-slate-650 px-1.5 py-0.5 rounded-md">
                                      {voter.split(" ").slice(-1)[0]}
                                    </span>
                                  ))}
                                </div>

                                {/* Vote triggers */}
                                {isVoting && !isVotedByUser && (
                                  <button
                                    onClick={() => handleCastVote(dec.id, opt.option)}
                                    className="mt-2 w-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-center py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg transition-all hover:cursor-pointer"
                                  >
                                    Cast Ballot Link
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Action directives when decision completed */}
                        {isPassed && (
                          <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-xl flex items-center justify-between text-xs text-blue-900 font-semibold gap-3">
                            <span>Passed standard consensus requirement. Proposing implementation...</span>
                            <button
                              onClick={() => handleAdoptDecision(dec.id)}
                              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] uppercase px-3 py-1.5 rounded-lg shrink-0 hover:cursor-pointer"
                            >
                              Adopt & Implement
                            </button>
                          </div>
                        )}

                        {isImplemented && (
                          <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-xs text-emerald-900 font-semibold select-text">
                            <span className="font-bold">Ledger Outcome:</span> "{dec.outcome}"
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Sidebar: Strategic Ballot guideline */}
              <div className="bg-slate-900 border border-slate-950 p-6 rounded-2xl text-slate-100 shadow-md h-fit space-y-4">
                <div className="flex items-center gap-1.5">
                  <Vote className="w-5 h-5 text-indigo-400" />
                  <h4 className="text-sm font-bold uppercase tracking-wider text-white">Consensus Guidelines</h4>
                </div>

                <div className="text-xs text-slate-400 space-y-3 leading-relaxed font-sans">
                  <p>
                    Strategic corporate directives cannot be adopted unilaterally. Any AI board executive or authorized root personnel may propose strategic motions.
                  </p>
                  <p>
                    A <strong>simple majority rule of 5 council votes</strong> passes the motion. Once passed, you can execute the "Adopt & Implement" callback, which synchronizes and documents the mandate in the enterprise ledger logs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 4: AI TASK DELEGATION TRACKER */}
        {activeSubTab === "tasks" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Render selected task updater when clicked */}
            {selectedTaskId && (
              <div className="bg-white border border-indigo-200/80 rounded-2xl p-6 shadow-md max-w-xl mx-auto space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-sm font-extrabold text-slate-800">Dynamic Task Directive Oversight Form</h4>
                  </div>
                  <button
                    onClick={() => setSelectedTaskId(null)}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleUpdateTaskStatus} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Progress Coefficient ({updatedProgress}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={updatedProgress}
                      onChange={(e) => setUpdatedProgress(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Status Label Mode</label>
                    <select
                      value={updatedStatus}
                      onChange={(e) => setUpdatedStatus(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Pending">Pending Audit</option>
                      <option value="In Progress">Active Sandbox In Progress</option>
                      <option value="Completed">System Milestone Completed</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Operational Progress Annotation Log</label>
                    <textarea
                      rows={2}
                      value={taskLogText}
                      onChange={(e) => setTaskLogText(e.target.value)}
                      placeholder="Specify findings, supply chains secured or server cluster names..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-650 hover:bg-indigo-500 text-white py-2 text-xs font-bold rounded-xl shadow transition-all hover:cursor-pointer"
                  >
                    Transmit Progress Update Metrics
                  </button>
                </form>
              </div>
            )}

            {/* Grid display of active layout of Board direct tasks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task) => {
                const isCompleted = task.status === "Completed";
                return (
                  <div key={task.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1.5 flex-1 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-indigo-500 font-bold">{task.id}</span>
                          <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                            task.priority === "Critical" ? "bg-red-50 border-red-200 text-red-700" :
                            task.priority === "High" ? "bg-amber-50 border-amber-200 text-amber-700" :
                            "bg-slate-50 border-slate-200 text-slate-750"
                          }`}>
                            {task.priority} Priority
                          </span>
                        </div>
                        <h3 className="text-xs font-extrabold text-slate-800 line-clamp-1">{task.title}</h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2">{task.description}</p>
                      </div>

                      {/* Right Status */}
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        isCompleted ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-blue-50 border-blue-200 text-blue-700"
                      }`}>
                        {task.status}
                      </span>
                    </div>

                    {/* Slider representation */}
                    <div className="space-y-1 pt-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-semibold uppercase">Progress Status</span>
                        <span className="font-mono font-bold text-slate-700">{task.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          style={{ width: `${task.progress}%` }}
                          className={`h-1.5 rounded-full ${isCompleted ? "bg-emerald-500" : "bg-indigo-600"}`}
                        />
                      </div>
                    </div>

                    {/* Logs history & Edit trigger */}
                    <div className="pt-3 border-t border-slate-50 space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-slate-550">
                        <span className="font-semibold block uppercase">Assignee: {task.assignedTo}</span>
                        <span className="font-semibold block">Due: {task.dueDate}</span>
                      </div>

                      {/* Logs feed history list */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Audit Trail Logs</span>
                        <div className="space-y-1 pl-1 border-l-2 border-indigo-150">
                          {task.followUpLogs.map((lg, lgIdx) => (
                            <span key={lgIdx} className="text-[9px] text-slate-650 block leading-tight font-sans">
                              {lg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Manual update button */}
                      <button
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setUpdatedProgress(task.progress);
                          setUpdatedStatus(task.status);
                        }}
                        className="mt-2 w-full bg-slate-50 text-slate-700 font-bold border border-slate-200 hover:border-indigo-300 hover:bg-slate-100 py-1.5 text-[10px] uppercase tracking-wider rounded-lg transition-all hover:cursor-pointer"
                      >
                        Adjust Progress Parameters
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUBTAB 5: ENTERPRISE AUDIT RISK CENTER */}
        {activeSubTab === "risks" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Risk Dashboard Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Tracked Vectors</p>
                  <p className="text-2xl font-bold font-sans text-slate-900">{risks.length}</p>
                </div>
                <Activity className="w-8 h-8 text-indigo-500" />
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">High Risk Vectors ({">"}70 Score)</p>
                  <p className="text-2xl font-bold font-sans text-red-650">{risks.filter(r => r.score >= 70 && r.status !== "Resolved").length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Mitigations</p>
                  <p className="text-2xl font-bold font-sans text-amber-650">{risks.filter(r => r.status === "Mitigating").length}</p>
                </div>
                <Sliders className="w-8 h-8 text-amber-500" />
              </div>
            </div>

            {/* Risks List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {risks.map((risk) => {
                const isActive = risk.status === "Active";
                const isMitigating = risk.status === "Mitigating";
                const isResolved = risk.status === "Resolved";

                return (
                  <div key={risk.id} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono text-slate-400 font-bold">{risk.id}</span>
                          <span className="text-[9px] font-bold uppercase bg-slate-100 border text-slate-600 px-2 rounded-full">
                            Category: {risk.category}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-800 font-sans">{risk.title}</h3>
                        <p className="text-xs text-slate-500 font-semibold font-sans">{risk.description}</p>
                      </div>

                      {/* Score display badge */}
                      <div className="text-right flex flex-col items-end gap-1.5">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          risk.score >= 70 && !isResolved ? "bg-red-50 border-red-250 text-red-750 font-extrabold" :
                          risk.score >= 40 && !isResolved ? "bg-amber-50 border-amber-250 text-amber-750 font-extrabold" :
                          "bg-emerald-50 border-emerald-250 text-emerald-750 font-extrabold"
                        }`}>
                          Score: {risk.score}
                        </span>
                        
                        <span className={`text-[9px] font-bold uppercase tracking-widest leading-none block border px-1.5 rounded py-0.5 ${
                          isResolved ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                          isMitigating ? "bg-amber-50 text-amber-600 border-amber-200 animate-pulse" :
                          "bg-red-50 text-red-600 border-red-200"
                        }`}>
                          {risk.status}
                        </span>
                      </div>
                    </div>

                    {/* Mitigation plan text */}
                    <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1.5 select-text">
                      <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold block">Consolidated Mitigation Strategy</span>
                      <p className="text-xs text-slate-700 leading-relaxed font-sans">{risk.mitigationPlan}</p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-50 font-semibold">
                      <span className="text-slate-500 font-bold block uppercase pr-2">Reported by: {risk.reportedBy}</span>

                      {!isResolved && (
                        <button
                          onClick={() => handleMitigateRisk(risk.id, risk.title)}
                          disabled={isMitigating}
                          className={`px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-wider rounded-xl transition-all shadow-sm ${
                            isMitigating
                              ? "bg-slate-100 text-slate-400 border border-slate-200"
                              : "bg-indigo-600 hover:bg-indigo-500 text-white hover:cursor-pointer"
                          }`}
                        >
                          {isMitigating ? "Mitigation Plan Deployed" : "Trigger Emergency Action Plan"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUBTAB 6: DYNAMIC JOINT STRATEGIC COMMAND CENTER */}
        {activeSubTab === "command-center" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Split screen with preset Advisory Cards and command prompts */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Left Column preset triggers */}
              <div className="space-y-4 lg:col-span-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block pb-1 border-b border-slate-200">
                  Preset Advisory Prompts
                </span>

                {[
                  { text: "How is the company performing?", label: "Assess Corporate Health", icon: Activity },
                  { text: "Which department needs attention?", label: "Identify Bottleneck Risk", icon: AlertTriangle },
                  { text: "What risks exist?", label: "Enterprise Risk Center Briefing", icon: TrendingUp },
                  { text: "How can we improve profitability?", label: "Optimize EBIT Margins Strategy", icon: Coins }
                ].map((pre, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAskCommandCenter(pre.text)}
                    className="w-full text-left bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:border-indigo-300 hover:shadow transition-all flex flex-col gap-2 group hover:cursor-pointer"
                  >
                    <div className="flex justify-between items-center w-full">
                      <pre.icon className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-650 font-sans block leading-none">
                        {pre.label}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold line-clamp-1 group-hover:text-indigo-950">
                        {pre.text}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right Columns: Strategic console response */}
              <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[440px] space-y-6">
                
                {/* Console header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-800">Joint Board room Advisory Console</h4>
                      <p className="text-[10px] text-slate-400 uppercase font-mono">Consolidated Cognitive Matrix Sandbox API</p>
                    </div>
                  </div>
                  
                  {isLoadingAnswer && (
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest animate-pulse p-1 bg-indigo-50 border border-indigo-100 rounded">
                      INTERROGATING MATRICES...
                    </span>
                  )}
                </div>

                {/* Console Response feed output */}
                <div className="flex-1 bg-slate-50 border border-slate-150 rounded-2xl p-6 overflow-y-auto space-y-4 max-h-[380px] select-text">
                  {centerAnswer ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-slate-800 space-y-4 leading-relaxed font-sans"
                    >
                      {/* Formatted rendering block of Markdown summary text */}
                      <div className="prose prose-sm max-w-none text-slate-800">
                        {centerAnswer.split("\n").map((line, lIdx) => {
                          if (line.startsWith("###")) {
                            return <h3 key={lIdx} className="text-sm font-extrabold text-indigo-950 mt-4 mb-2 first:mt-0 font-sans">{line.replace("###", "").trim()}</h3>;
                          }
                          if (line.startsWith("####")) {
                            return <h4 key={lIdx} className="text-xs font-bold text-slate-900 mt-3 mb-1 font-sans">{line.replace("####", "").trim()}</h4>;
                          }
                          if (line.startsWith("-")) {
                            return <li key={lIdx} className="ml-4 list-disc font-semibold text-slate-850 my-1">{line.replace("-", "").trim()}</li>;
                          }
                          if (line.trim().startsWith("1.") || line.trim().startsWith("2.") || line.trim().startsWith("3.")) {
                            return <div key={lIdx} className="ml-4 font-semibold text-slate-850 my-1">{line.trim()}</div>;
                          }
                          return <p key={lIdx} className="my-1.5 font-semibold text-slate-650">{line}</p>;
                        })}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 py-12">
                      <Activity className="w-8 h-8 text-slate-300 animate-pulse" />
                      <p className="text-xs font-sans font-semibold">Ready to formulate strategic executive summaries.</p>
                      <p className="text-[10px] text-slate-400 max-w-sm">
                        Input custom strategy queries or click presets on the left side menu rail to query active indices.
                      </p>
                    </div>
                  )}
                </div>

                {/* Manual Text Command Box */}
                <div className="border-t border-slate-100 pt-4 flex gap-3">
                  <input
                    type="text"
                    value={centerPrompt}
                    onChange={(e) => setCenterPrompt(e.target.value)}
                    placeholder="Submit a custom strategic inquiry to the board (e.g. How is our microcontroller stock level?)..."
                    className="flex-1 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAskCommandCenter();
                    }}
                  />
                  <button
                    onClick={() => handleAskCommandCenter()}
                    disabled={isLoadingAnswer || !centerPrompt}
                    className="bg-indigo-650 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 text-white px-5 py-3 text-xs font-bold rounded-xl shadow-lg transition-all shadow-indigo-600/10 hover:cursor-pointer flex items-center justify-center gap-2 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Inquire Board</span>
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>

      {/* ========================================== */}
      {/* DIALOGS AND MODALS SECTION                 */}
      {/* ========================================== */}

      {/* 1. Schedule Synchronicity Meeting Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-slate-900/65 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border border-slate-200 max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-950 text-sm font-sans">Schedule AI Board Room Sync</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold px-2 py-1 rounded"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleScheduleMeeting} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Meeting Agenda Title</label>
                <input
                  type="text"
                  required
                  value={newMeetingTitle}
                  onChange={(e) => setNewMeetingTitle(e.target.value)}
                  placeholder="e.g., Q3 Consolidated Cash Reserves Review"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Core Strategic Topic</label>
                <textarea
                  rows={2}
                  required
                  value={newMeetingTopic}
                  onChange={(e) => setNewMeetingTopic(e.target.value)}
                  placeholder="Detail variables, microcontroller safety stocks, or SaaS cost cutting..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 block">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={newMeetingDate}
                    onChange={(e) => setNewMeetingDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 block">Sync Time</label>
                  <input
                    type="time"
                    required
                    value={newMeetingTime}
                    onChange={(e) => setNewMeetingTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-650 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl shadow text-xs transition-all hover:cursor-pointer"
              >
                Assemble Sync Directives
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* 2. Proposal Decision Ballot Modal */}
      {showDecisionModal && (
        <div className="fixed inset-0 bg-slate-900/65 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border border-slate-200 max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-950 text-sm font-sans">Propose Strategic Ballot Motion</h3>
              <button
                onClick={() => setShowDecisionModal(false)}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-500 px-2 py-1 rounded font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleProposeDecision} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Motion Title</label>
                <input
                  type="text"
                  required
                  value={newDecisionTitle}
                  onChange={(e) => setNewDecisionTitle(e.target.value)}
                  placeholder="e.g., Adopt Dual-Sourcing Microcontroller RFPs"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Motion Scope Description</label>
                <textarea
                  rows={3}
                  required
                  value={newDecisionDesc}
                  onChange={(e) => setNewDecisionDesc(e.target.value)}
                  placeholder="Explicitly detail variables, procurement parameters, alternative brokers or expected savings metrics..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-650 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl shadow text-xs transition-all hover:cursor-pointer"
              >
                Release Ballot for Board Votes
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* 3. Assign Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/65 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border border-slate-200 max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-950 text-sm font-sans">Assign Board Directive</h3>
              <button
                onClick={() => setShowTaskModal(false)}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-500 px-2 py-1 rounded font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Directive Title</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g., Calibrate SMT Line A drill alignment"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Directive Instructions</label>
                <textarea
                  rows={2}
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Specify task scope and guidelines..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 block">Responsible Council</label>
                  <select
                    value={newTaskAssignee}
                    onChange={(e) => setNewTaskAssignee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  >
                    <option value="AI CEO Sarah">AI CEO Sarah</option>
                    <option value="AI CFO Marcus">AI CFO Marcus</option>
                    <option value="AI COO Blake">AI COO Blake</option>
                    <option value="AI CTO Victor">AI CTO Victor</option>
                    <option value="AI CHRO Evelyn">AI CHRO Evelyn</option>
                    <option value="AI Procurement Arthur">AI Procurement Arthur</option>
                    <option value="AI Plant Supt Miller">AI Plant Supt Miller</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 block">Task Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical Priority</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 block">Due Date</label>
                <input
                  type="date"
                  required
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-650 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl shadow text-xs transition-all hover:cursor-pointer"
              >
                Assign Directive Block
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
