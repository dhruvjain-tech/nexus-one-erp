/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Plus,
  Loader2,
  CheckCircle,
  Calendar,
  User as UserIcon,
  FileText,
  AlertTriangle,
  Award,
  Zap,
  Info,
  Layers,
  ChevronRight,
  Database,
  Filter,
  Users,
  Target,
  Brain,
  History,
  Check,
  Eye
} from "lucide-react";
import { User } from "../types";

interface OrgMemoryModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function OrgMemoryModule({
  user,
  onPostActivity,
  onAddNotification
}: OrgMemoryModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "search" | "decisions" | "projects" | "meetings">("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Stored state
  const [memories, setMemories] = useState<{
    projects: any[];
    policies: any[];
    strategies: any[];
    knowledgeBase: any[];
    recommendations: any[];
    meetings: any[];
    decisions: any[];
  }>({
    projects: [],
    policies: [],
    strategies: [],
    knowledgeBase: [],
    recommendations: [],
    meetings: [],
    decisions: []
  });

  // Search and filter filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  // Form states
  const [showAddModal, setShowAddModal] = useState<"project" | "policy" | "strategy" | "kb" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Add Project fields
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projOwner, setProjOwner] = useState("");
  const [projProgress, setProjProgress] = useState(0);

  // Add KB/Policy/Strategy fields
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [dept, setDept] = useState("");
  const [kbCategory, setKbCategory] = useState("SOP");

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/org/memory");
      if (!res.ok) throw new Error("Could not retrieve organizational memory.");
      const data = await res.json();
      setMemories({
        projects: data.projects || [],
        policies: data.policies || [],
        strategies: data.strategies || [],
        knowledgeBase: data.knowledgeBase || [],
        recommendations: data.recommendations || [],
        meetings: data.meetings || [],
        decisions: data.decisions || []
      });
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed dynamic load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName) return;
    try {
      setSubmitting(true);
      const payload = {
        name: projName,
        description: projDesc,
        owner: projOwner || user.name,
        progress: projProgress,
        milestones: [
          { title: "Project Initiated", date: new Date().toISOString().substring(0, 10), status: "Completed" },
          { title: "Review Milestone", date: new Date().toISOString().substring(0, 10), status: "Pending" }
        ],
        decisions: [],
        risks: []
      };

      const res = await fetch("/api/org/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Could not spawn new enterprise project memory.");
      await fetchMemories();
      onPostActivity("CREATE_PROJECT_MEMORY", `Created project timeline memory for: ${projName}`);
      onAddNotification("Project Memory Spawned", `New project: "${projName}" successfully committed.`, "OPERATIONS");
      
      // Reset
      setProjName("");
      setProjDesc("");
      setProjOwner("");
      setProjProgress(0);
      setShowAddModal(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/org/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, department: dept || "Operations", approvedBy: user.name })
      });
      if (!res.ok) throw new Error("Failed to commit operational policy.");
      await fetchMemories();
      onPostActivity("CREATE_POLICY_MEMORY", `Created formal policy: ${title}`);
      onAddNotification("System Policy Logged", `New operational policy committed to registry.`, "COMPLIANCE");
      
      setTitle("");
      setContent("");
      setDept("");
      setShowAddModal(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateStrategy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/org/strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, department: dept || "Executive Office", approvedBy: user.name })
      });
      if (!res.ok) throw new Error("Failed to store strategic advisory directive.");
      await fetchMemories();
      onPostActivity("CREATE_STRATEGY_MEMORY", `Created strategic guideline: ${title}`);
      
      setTitle("");
      setContent("");
      setDept("");
      setShowAddModal(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateKB = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/org/knowledgebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, category: kbCategory, department: dept || "General", author: user.name })
      });
      if (!res.ok) throw new Error("Failed to archive standard operational procedure.");
      await fetchMemories();
      onPostActivity("CREATE_SOP_MEMORY", `Logged production SOP: ${title}`);
      
      setTitle("");
      setContent("");
      setDept("");
      setKbCategory("SOP");
      setShowAddModal(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Build aggregate items for search filtering
  const allSearchableItems = [
    ...memories.projects.map((p) => ({ ...p, type: "Project", searchKey: `${p.name} ${p.description} ${p.owner}`.toLowerCase() })),
    ...memories.policies.map((p) => ({ ...p, type: "Policy", searchKey: `${p.title} ${p.content} ${p.department}`.toLowerCase() })),
    ...memories.strategies.map((s) => ({ ...s, type: "Strategy", searchKey: `${s.title} ${s.content} ${s.department}`.toLowerCase() })),
    ...memories.knowledgeBase.map((k) => ({ ...k, type: "Knowledge Base (SOP)", searchKey: `${k.title} ${k.content} ${k.category} ${k.department}`.toLowerCase() })),
    ...memories.recommendations.map((r) => ({ ...r, type: "Executive Recommendation", searchKey: `${r.title} ${r.content} ${r.department}`.toLowerCase() })),
    ...memories.decisions.map((d) => ({ ...d, type: "Board Decision", searchKey: `${d.title} ${d.outcome} ${d.proposedBy || d.author || "Board"}`.toLowerCase() }))
  ];

  const filteredItems = allSearchableItems.filter((item) => {
    const matchesSearch = item.searchKey.includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "All" || (item.department && item.department.toLowerCase().includes(selectedDept.toLowerCase())) || (item.category && item.category.toLowerCase().includes(selectedDept.toLowerCase()));
    return matchesSearch && matchesDept;
  });

  // Departments for list filter
  const departmentsList = ["All", "Finance", "Procurement", "Production", "Technology", "Executive"];

  return (
    <div id="org-memory-workspace" className="flex flex-col h-full bg-[#050409] text-slate-100 overflow-y-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-[#0b0a1d] to-[#050409] border-b border-indigo-950/40 sticky top-0 bg-opacity-95 backdrop-blur-md z-40 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <History className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold tracking-tight text-white font-sans">ORGANIZATIONAL MEMORY</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl font-sans">
            Autonomous Digital Twin ledger mapping long-term strategic roadmaps, historical board decisions, Standard Operating Procedures (SOPs), and operational timelines.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddModal("project")}
            className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-500/10 hover:cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Spawn Project</span>
          </button>
          <button
            onClick={() => setShowAddModal("kb")}
            className="px-3.5 py-1.5 bg-indigo-950/40 border border-indigo-500/30 hover:bg-indigo-900/30 text-indigo-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log SOP/Doc</span>
          </button>
        </div>
      </div>

      {/* Internal Navigation Sub-tabs */}
      <div className="flex border-b border-indigo-950/40 bg-black/45 px-6 gap-6 pt-2">
        {(["dashboard", "search", "decisions", "projects", "meetings"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`py-3.5 text-xs font-bold font-sans relative transition-all hover:cursor-pointer uppercase tracking-wider ${
              activeSubTab === tab ? "text-indigo-400" : "text-slate-400 hover:text-slate-350"
            }`}
          >
            {tab === "dashboard" && "Dashboard Twin"}
            {tab === "search" && "Universal Search & KB"}
            {tab === "decisions" && "Decision Timeline"}
            {tab === "projects" && "Project Timeline"}
            {tab === "meetings" && "Meeting Archives"}

            {activeSubTab === tab && (
              <motion.div
                layoutId="subtab-active-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
              />
            )}
          </button>
        ))}
      </div>

      {/* Main Workspace Body Content */}
      <div className="p-6 flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-xs text-slate-500 font-mono">Retrieving historical enterprise memories...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl text-red-400 text-xs font-mono max-w-2xl mx-auto flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div>
              <p className="font-bold">Database Access Error</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeSubTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                {/* Aggregate Statistics Header */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-[#0b0a1a] border border-indigo-950/60 rounded-xl p-4 flex items-center gap-4 shadow-sm shadow-indigo-950/20">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                      <Target className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active Projects</p>
                      <p className="text-xl font-bold text-slate-200 mt-1 leading-none">{memories.projects.length}</p>
                    </div>
                  </div>

                  <div className="bg-[#0b0a1a] border border-indigo-950/60 rounded-xl p-4 flex items-center gap-4 shadow-sm shadow-indigo-950/20">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                      <History className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Decisions Mapped</p>
                      <p className="text-xl font-bold text-slate-200 mt-1 leading-none">{memories.decisions.length}</p>
                    </div>
                  </div>

                  <div className="bg-[#0b0a1a] border border-indigo-950/60 rounded-xl p-4 flex items-center gap-4 shadow-sm shadow-indigo-950/20">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Database className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Policies & SOPs</p>
                      <p className="text-xl font-bold text-slate-200 mt-1 leading-none">{memories.policies.length + memories.knowledgeBase.length}</p>
                    </div>
                  </div>

                  <div className="bg-[#0b0a1a] border border-indigo-950/60 rounded-xl p-4 flex items-center gap-4 shadow-sm shadow-indigo-950/20">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Meetings Cached</p>
                      <p className="text-xl font-bold text-slate-200 mt-1 leading-none">{memories.meetings.length}</p>
                    </div>
                  </div>
                </div>

                {/* Digital Twin Conceptual Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left: Memory Retrieval State */}
                  <div className="bg-gradient-to-b from-[#0a0918] to-[#040409] border border-indigo-950/50 p-5 rounded-xl lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between border-b border-indigo-950/55 pb-3">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-indigo-400" />
                        <h3 className="text-sm font-bold tracking-tight text-white">AI Context Retrieval Engine State</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-green-500/10 text-green-400 border border-green-500/20 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse"></span>
                        Auto-Synchronized
                      </span>
                    </div>

                    <div className="bg-black/40 border border-indigo-950/60 p-4 rounded-lg font-mono text-[11px] leading-relaxed text-slate-350 space-y-2">
                      <p className="text-indigo-400 font-bold">✓ HOOKS DETECTED ON CORE DECISION RUNNERS</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-400">
                        <li>AI Board Council syncs via <code className="text-cyan-300">getOrganizationalMemoryContext()</code></li>
                        <li>Autopilot strategic routines read active S/4HANA & resourcing constraints</li>
                        <li>Historical Board decisions directly influence future debating prompts</li>
                      </ul>
                      <div className="pt-2 border-t border-indigo-950/40 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Database Reference Key: DB_FILE_MEM_P8A</span>
                        <span>Symmetric Ingress: Active</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-300">Active Operational Core Policies (Treasury / Cloud):</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {memories.policies.map((pol) => (
                          <div key={pol.id} className="p-3 bg-black/20 border border-indigo-950/40 rounded-lg space-y-1">
                            <p className="font-sans text-xs font-bold text-indigo-300">{pol.title}</p>
                            <p className="text-[10px] text-slate-400 text-line-clamp-2">{pol.content}</p>
                            <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1 border-t border-indigo-950/10 font-mono">
                              <span>Dept: {pol.department}</span>
                              <span>By: {pol.approvedBy}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Key Strategic Directives + Recent Activity */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-b from-[#0a0918] to-[#040409] border border-indigo-950/50 p-5 rounded-xl space-y-4">
                      <div className="border-b border-indigo-950/55 pb-3 flex items-center gap-2">
                        <Award className="w-4 h-4 text-cyan-400" />
                        <h4 className="text-sm font-bold text-white">Advisory Strategic Directives</h4>
                      </div>

                      <div className="space-y-3">
                        {memories.strategies.map((str) => (
                          <div key={str.id} className="p-3 bg-black/30 border border-indigo-950/45 rounded-lg space-y-1.5 hover:border-indigo-800/45 transition">
                            <h5 className="font-sans text-xs font-bold text-slate-200">{str.title}</h5>
                            <p className="text-[10px] text-slate-400 leading-normal">{str.content}</p>
                            <div className="flex items-center justify-between text-[8px] text-slate-500 font-mono pt-1">
                              <span>Symmetric Area: {str.department}</span>
                              <span>By: {str.approvedBy || "AI Council"}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gradient-to-b from-[#0a0918] to-[#040409] border border-indigo-950/50 p-5 rounded-xl space-y-4">
                      <div className="border-b border-indigo-950/55 pb-3 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-indigo-400" />
                        <h4 className="text-sm font-bold text-white">Create Strategic Directive</h4>
                      </div>
                      <p className="text-[11px] text-slate-400">Spawn a new strategic baseline or policy to immediately bind future AI boardroom syncs.</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setShowAddModal("policy")}
                          className="py-2 px-3 bg-indigo-950/40 border border-indigo-500/20 hover:border-indigo-400/40 text-indigo-300 font-bold text-[10px] rounded-lg text-center hover:cursor-pointer transition"
                        >
                          + Policy Registry
                        </button>
                        <button
                          onClick={() => setShowAddModal("strategy")}
                          className="py-2 px-3 bg-cyan-950/40 border border-cyan-500/20 hover:border-cyan-400/40 text-cyan-300 font-bold text-[10px] rounded-lg text-center hover:cursor-pointer transition"
                        >
                          + Strategy Manual
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === "search" && (
              <motion.div
                key="search"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                {/* Search Bar Block */}
                <div className="bg-[#0b0a1d] border border-indigo-950/70 p-5 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between">
                  {/* Search query input */}
                  <div className="relative w-full md:w-1/2">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      className="w-full bg-black/40 border border-indigo-950/80 rounded-lg pl-9 pr-4 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500/40 font-sans"
                      placeholder="Type keywords (e.g. 'S/4HANA', 'SMT', 'Microchip', 'Sarah')..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Filter criteria list */}
                  <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
                    {departmentsList.map((dept) => (
                      <button
                        key={dept}
                        onClick={() => setSelectedDept(dept)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans transition hover:cursor-pointer border ${
                          selectedDept === dept
                            ? "bg-indigo-600 border-indigo-500 text-white"
                            : "bg-black/30 border-indigo-950/80 text-slate-400 hover:text-slate-200 hover:border-indigo-900"
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Results Display */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                      FOUND {filteredItems.length} RECORDED SYSTEMS MEMORIES
                    </p>
                    <p className="text-xs font-mono text-slate-550">Memory Engine Search: Active</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredItems.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-[#0b0a1a]/60 border border-indigo-950/50 rounded-xl p-4 space-y-3 shadow-md shadow-black/35 relative overflow-hidden group hover:border-indigo-800/50 transition-all"
                      >
                        {/* Type indicator banner top-right */}
                        <div className="absolute top-3 right-3 text-[9px] font-mono font-bold bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                          {item.type}
                        </div>

                        {/* Title & Info */}
                        <div className="space-y-1 bg-black/10 rounded-lg">
                          <h4 className="text-xs font-bold text-white pr-24 leading-tight font-sans">
                            {item.name || item.title || "Untitled Record"}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono">ID: {item.id}</span>
                        </div>

                        {/* Content text */}
                        <p className="text-xs text-slate-350 leading-relaxed font-sans mt-1">
                          {item.description || item.content || item.outcome || "No description outline committed."}
                        </p>

                        {/* Metadata Footer */}
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono border-t border-indigo-950/35 pt-2.5 mt-2">
                          <span className="flex items-center gap-1">
                            <UserIcon className="w-3 h-3 text-slate-550" />
                            By: {item.owner || item.approvedBy || item.proposedBy || item.author || "Global Board"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-550" />
                            {item.startDate || item.createdDate || "2026-05-31"}
                          </span>
                        </div>
                      </div>
                    ))}

                    {filteredItems.length === 0 && (
                      <div className="col-span-2 py-12 text-center text-slate-500 font-sans text-xs">
                        No memorized records found matching prompt criteria. Try refining your corporate keywords!
                      </div>
                    )}
                  </div>
                </div>

                {/* SOP / Knowledge Base section specifically */}
                <div className="bg-[#0b0a1d]/40 border border-indigo-950/50 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-950/50 pb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      <h4 className="text-sm font-bold text-white">Centralized Knowledge Documentation (SOPs)</h4>
                    </div>
                    <span className="text-xs text-indigo-400 font-mono font-bold">Standard Operating Guidelines</span>
                  </div>

                  <div className="space-y-4">
                    {memories.knowledgeBase.map((kb) => (
                      <div key={kb.id} className="p-4 bg-black/30 border border-indigo-950/40 rounded-xl space-y-2 hover:border-indigo-800/40 transition">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-bold font-mono bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                              {kb.category}
                            </span>
                            <h5 className="font-sans text-xs font-bold text-slate-100">{kb.title}</h5>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">Created: {kb.createdDate}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-normal">{kb.content}</p>
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono border-t border-indigo-950/20 pt-1.5">
                          <span>Symmetric Area: {kb.department}</span>
                          <span>Author: {kb.author}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === "decisions" && (
              <motion.div
                key="decisions"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="border-b border-indigo-950/50 pb-3">
                  <h3 className="text-sm font-bold text-white font-sans uppercase tracking-wider">BOARD & EXECUTIVE DECISION TIMELINE</h3>
                  <p className="text-xs text-slate-400 mt-1">Symmetric timeline history tracking official strategic directives committed during AI Board sessions.</p>
                </div>

                <div className="relative border-l border-indigo-950/60 pl-6 space-y-6 ml-3 py-2">
                  {memories.decisions.map((dec, idx) => {
                    const isImplemented = dec.status === "Implemented";
                    const isProposed = dec.status === "Proposed" || !dec.status;
                    return (
                      <div key={dec.id || idx} className="relative group">
                        {/* Bullet Marker */}
                        <div className={`absolute -left-[31px] top-1.5 w-[11px] h-[11px] rounded-full border-2 bg-[#050409] transition-colors ${
                          isImplemented ? "border-emerald-500 bg-emerald-500/10" : "border-indigo-400 bg-indigo-400/10"
                        }`} />

                        {/* Decision Details Box */}
                        <div className="bg-[#0b0a1d]/60 border border-indigo-950/50 rounded-xl p-5 space-y-3 max-w-4xl transition-all hover:bg-[#0b0a1a]/85 hover:border-indigo-800/40">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-indigo-400" />
                              Date: {dec.date || "2026-05-31"}
                            </span>
                            <span className={`self-start px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                              isImplemented ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/20" : "bg-indigo-950/60 text-indigo-300 border border-indigo-500/20"
                            }`}>
                              {dec.status || "Approved"}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-white font-sans hover:text-indigo-300 transition">
                              {dec.title}
                            </h4>
                            <p className="text-[10px] text-slate-500 font-mono">Proposed By: <code className="text-cyan-300">{dec.proposedBy || "AI CEO Sarah"}</code></p>
                          </div>

                          <div className="text-xs text-slate-350 leading-relaxed font-sans bg-black/20 p-3 rounded-lg border border-indigo-950/40">
                            <strong>Rationale/Guideline:</strong> {dec.content || dec.description || "Historical corporate decision committed."}
                          </div>

                          {dec.outcome && (
                            <div className="text-xs text-emerald-400/90 leading-relaxed font-sans bg-emerald-950/15 p-3 rounded-lg border border-emerald-950/30 flex items-start gap-2.5">
                              <Check className="w-3.5 h-3.5 mt-0.5" />
                              <div>
                                <strong className="text-emerald-300 font-sans">Implementation Output:</strong>
                                <p className="mt-0.5 text-[11px] text-slate-350">{dec.outcome}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {memories.decisions.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-xs font-sans">
                      No board decisions registered in active organizational memory. Use the AI Board Room to propose and vote!
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeSubTab === "projects" && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="border-b border-indigo-950/50 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white font-sans uppercase tracking-wider">PROJECT TIMELINE & OUTCOMES ARCHIVE</h3>
                    <p className="text-xs text-slate-400 mt-1">Symmetric project history ledger mapping milestones, committed decisions, risks, and timeline outputs.</p>
                  </div>
                  <button
                    onClick={() => setShowAddModal("project")}
                    className="px-3.5 py-1.5 bg-indigo-950/30 border border-indigo-500/30 hover:border-indigo-400/40 text-indigo-300 rounded-lg text-xs font-bold hover:cursor-pointer flex items-center gap-1"
                  >
                    + Spawn Project timeline
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {memories.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-gradient-to-r from-[#0b0a1d]/60 to-[#050409] border border-indigo-950/60 rounded-xl p-5 space-y-4"
                    >
                      {/* Top Header Row with status, progress */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-950/40 pb-3">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white font-sans">{proj.name}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">Owner: <code className="text-cyan-300">{proj.owner}</code> | Dates: {proj.startDate} to {proj.endDate || "Ongoing"}</span>
                        </div>

                        {/* Progress Bar Gauge */}
                        <div className="flex items-center gap-3 w-full sm:w-48">
                          <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-indigo-950/30">
                            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full" style={{ width: `${proj.progress}%` }} />
                          </div>
                          <span className="text-xs font-mono font-bold text-slate-300 shrink-0">{proj.progress}%</span>
                        </div>
                      </div>

                      {/* Project history and descriptive body */}
                      <p className="text-xs text-slate-350 leading-relaxed font-sans">
                        {proj.description || "Active corporate ledger scaling migration."}
                      </p>

                      {/* Timeline / Milestones Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {/* Left column milestones list */}
                        <div className="bg-black/30 border border-indigo-950/40 rounded-lg p-3 space-y-3">
                          <p className="text-[10px] font-mono uppercase text-indigo-400 font-bold border-b border-indigo-950/30 pb-1.5">PROJECT ROADMAP MILESTONES</p>
                          <div className="space-y-2">
                            {(proj.milestones || []).map((mil: any, idx: number) => {
                              const isCompleted = mil.status === "Completed";
                              return (
                                <div key={idx} className="flex items-center justify-between text-xs font-sans">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${isCompleted ? "bg-emerald-400" : "bg-indigo-500 animate-pulse"}`} />
                                    <span className={isCompleted ? "text-slate-200" : "text-slate-400"}>{mil.title}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-500 font-mono">{mil.date}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Right column decisions and risks */}
                        <div className="bg-black/30 border border-indigo-950/40 rounded-lg p-3 space-y-3">
                          <p className="text-[10px] font-mono uppercase text-indigo-400 font-bold border-b border-indigo-950/30 pb-1.5">PROJECT DECISION LOGS</p>
                          <div className="space-y-2">
                            {(proj.decisions || []).map((dec: any, idx: number) => (
                              <div key={idx} className="text-[11px] leading-relaxed font-sans bg-black/10 p-2 rounded border border-indigo-950/20">
                                <div className="flex items-center justify-between font-bold text-slate-200">
                                  <span>{dec.title}</span>
                                  <span className="text-[9px] text-slate-500 font-mono">{dec.date}</span>
                                </div>
                                <p className="text-slate-400 text-[10px] mt-0.5">Outcome: {dec.outcome}</p>
                              </div>
                            ))}
                            {(proj.decisions || []).length === 0 && (
                              <p className="text-[10px] text-slate-500 font-mono italic">No decision logs associated specifically with this timeline.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeSubTab === "meetings" && (
              <motion.div
                key="meetings"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="border-b border-indigo-950/50 pb-3">
                  <h3 className="text-sm font-bold text-white font-sans uppercase tracking-wider">BOARD MEETING MINUTES ARCHIVE</h3>
                  <p className="text-xs text-slate-400 mt-1">Symmetric transcripts and minutes compiled by AI Board Executives upon completing sessions.</p>
                </div>

                <div className="space-y-4">
                  {memories.meetings.map((meet) => {
                    const isUpcoming = meet.status === "Scheduled";
                    return (
                      <div
                        key={meet.id}
                        className="bg-[#0b0a1d]/60 border border-indigo-950/50 rounded-xl p-5 space-y-3 transition hover:border-indigo-800/40"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-950/30 pb-2">
                          <div className="flex items-center gap-2">
                            <History className="w-4 h-4 text-indigo-400" />
                            <h4 className="text-xs font-bold text-white font-sans">{meet.title}</h4>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                            isUpcoming ? "bg-amber-950/40 text-amber-400" : "bg-indigo-950/40 text-indigo-300"
                          }`}>
                            {meet.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans pt-1">
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Topic Discussed</span>
                            <p className="text-slate-200 font-bold mt-0.5">{meet.topic || "Capital Funding Resourcing"}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Participants</span>
                            <p className="text-slate-350 mt-0.5 truncate">{meet.participants ? meet.participants.join(", ") : "AI CEO, AI CFO, AI CTO, AI Procurement"}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Date Conducted</span>
                            <p className="text-slate-350 mt-0.5">{meet.date || "2026-05-31"}</p>
                          </div>
                        </div>

                        {meet.minutes && (
                          <div className="bg-black/20 p-3.5 rounded-lg border border-indigo-950/45 text-xs text-slate-350 leading-relaxed font-mono">
                            <span className="font-sans font-bold text-slate-200">Formal Meeting Minutes:</span>
                            <p className="mt-1">{meet.minutes}</p>
                          </div>
                        )}

                        {meet.actionItems && meet.actionItems.length > 0 && (
                          <div className="space-y-1.5 font-sans pt-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono tracking-wider">Approved Spawned Actions Checklist:</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {meet.actionItems.map((act: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-2 text-xs border border-indigo-950/30 p-2 bg-black/10 rounded">
                                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-slate-300 truncate font-bold text-[11px]">{act.title}</p>
                                    <p className="text-[9px] text-slate-500">Assignee: {act.assignedTo}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* POPUP FORMS MODALS (Add Policy / Add STR / Add Project / Add KB) */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b0a1d] border border-indigo-900/40 p-6 rounded-2xl w-full max-w-lg space-y-4 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-indigo-950/50 pb-3">
                <h3 className="text-sm font-bold text-white font-sans uppercase tracking-widest flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  Commit to Organizational Memory
                </h3>
                <button
                  onClick={() => setShowAddModal(null)}
                  className="text-slate-400 hover:text-white font-sans text-xs hover:cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              {/* Form specifically for project spawning */}
              {showAddModal === "project" && (
                <form onSubmit={handleCreateProject} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Project Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                      placeholder="e.g. S/4HANA Cloud Ledger Migration"
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Project Description</label>
                    <textarea
                      rows={3}
                      className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45 resize-none"
                      placeholder="Operational details of the migration pipeline..."
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Project Owner</label>
                      <input
                        type="text"
                        className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                        placeholder="e.g. AI CTO Victor"
                        value={projOwner}
                        onChange={(e) => setProjOwner(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Progress (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                        value={projProgress}
                        onChange={(e) => setProjProgress(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer transition"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Commit Project Ledger"}
                  </button>
                </form>
              )}

              {/* Form for Policy / Strategy / KB archiving */}
              {(showAddModal === "policy" || showAddModal === "strategy" || showAddModal === "kb") && (
                <form
                  onSubmit={
                    showAddModal === "policy"
                      ? handleCreatePolicy
                      : showAddModal === "strategy"
                      ? handleCreateStrategy
                      : handleCreateKB
                  }
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Title / Heading *</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                      placeholder="e.g. Capital Reserves Retention Policy"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Department / Domain</label>
                      <input
                        type="text"
                        className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                        placeholder="e.g. Finance & Treasury"
                        value={dept}
                        onChange={(e) => setDept(e.target.value)}
                      />
                    </div>
                    {showAddModal === "kb" && (
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Category</label>
                        <select
                          className="w-full bg-black border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45"
                          value={kbCategory}
                          onChange={(e) => setKbCategory(e.target.value)}
                        >
                          <option value="SOP">SOP Manual</option>
                          <option value="Documentation">Documentation</option>
                          <option value="Policy">Policy Manual</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Detailed Content Guidelines *</label>
                    <textarea
                      rows={4}
                      required
                      className="w-full bg-black/40 border border-indigo-950 text-xs text-white p-2.5 rounded-lg outline-none focus:border-indigo-500/45 resize-none"
                      placeholder="Commit standard procedures, thresholds or strategic directives here..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer transition"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Commit Guideline Manual"}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
