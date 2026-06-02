/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Command, 
  Sparkles, 
  Activity, 
  History, 
  TrendingUp, 
  Users, 
  Workflow, 
  Briefcase, 
  Database, 
  ShoppingBag, 
  Coins, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  ArrowRight,
  Terminal,
  RefreshCw,
  FolderSync,
  Layers,
  HeartPulse,
  BookOpen,
  PieChart,
  HelpCircle,
  FileCheck
} from "lucide-react";
import { User } from "../types";
import { motion } from "motion/react";

interface CommandSearchWorkspaceProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, desc: string, category: "FINANCE" | "SALES" | "PROCUREMENT" | "HR" | "SYSTEM") => void;
}

export default function CommandSearchWorkspace({ 
  user, 
  onPostActivity, 
  onAddNotification 
}: CommandSearchWorkspaceProps) {
  // Navigation tabs for this workspace
  const [activeSubTab, setActiveSubTab] = useState<"command" | "search" | "analytics" | "feed">("command");
  
  // Search parameters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Show overdue invoices",
    "Show top customers",
    "high risk vendors",
    "Procurement projects",
    "Marcus Sterling"
  ]);

  // AI Command Center Parameters
  const [commandInput, setCommandInput] = useState("");
  const [commandResponse, setCommandResponse] = useState<any>(null);
  const [isExecutingCommand, setIsExecutingCommand] = useState(false);
  const [commandHistory, setCommandHistory] = useState<any[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState("");

  // Executive summaries parameters
  const [execSummaries, setExecSummaries] = useState<any>(null);
  const [isLoadingSummaries, setIsLoadingSummaries] = useState(true);

  // Recommendations
  const [recommendations, setRecommendations] = useState<any>(null);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);

  // Live Activity Feed
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);

  // Search analytics counters
  const [searchAnalytics, setSearchAnalytics] = useState<any>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true);

  // Terminal scroll assistance
  const responseEndRef = useRef<HTMLDivElement>(null);

  // Load all pre-aggregated dashboards
  const loadData = async () => {
    try {
      setIsLoadingSummaries(true);
      setIsLoadingRecommendations(true);
      setIsLoadingFeed(true);
      setIsLoadingAnalytics(true);

      const [resSummaries, resRecs, resFeed, resAnalytics] = await Promise.all([
        fetch("/api/executive/summaries"),
        fetch("/api/search/recommendations"),
        fetch("/api/unified-activity-feed"),
        fetch("/api/search/analytics")
      ]);

      if (resSummaries.ok) setExecSummaries(await resSummaries.json());
      if (resRecs.ok) setRecommendations(await resRecs.json());
      if (resFeed.ok) setActivityFeed(await resFeed.json());
      
      if (resAnalytics.ok) {
        const analyticsData = await resAnalytics.json();
        setSearchAnalytics(analyticsData);
        if (analyticsData.historyLogs) {
          setCommandHistory(analyticsData.historyLogs);
        }
      }

      setIsLoadingSummaries(false);
      setIsLoadingRecommendations(false);
      setIsLoadingFeed(false);
      setIsLoadingAnalytics(false);
    } catch (e) {
      console.error("Error fetching Phase 8D dashboard components:", e);
      // Fallback loadings safely
      setIsLoadingSummaries(false);
      setIsLoadingRecommendations(false);
      setIsLoadingFeed(false);
      setIsLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle Enterprise-Wide Search Execution
  const triggerSearch = async (queryToUse: string, categoryToUse: string = selectedCategory) => {
    if (!queryToUse.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(queryToUse)}&category=${categoryToUse}&userId=${user.id}&userName=${encodeURIComponent(user.name)}`
      );
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data);
        
        // Add to local suggestions list if new
        if (!recentSearches.includes(queryToUse)) {
          setRecentSearches(prev => [queryToUse, ...prev.slice(0, 7)]);
        }
        
        // Refresh analytics dashboard silently to sync counts
        fetch("/api/search/analytics")
          .then(res => res.json())
          .then(data => setSearchAnalytics(data))
          .catch(e => console.error(e));
      }
    } catch (err) {
      console.error("Critical search index fail:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Submit standard template command
  const executeCommand = async (commandStr: string) => {
    if (!commandStr.trim()) return;
    setIsExecutingCommand(true);
    setCommandResponse(null);
    setAiAnalysis("");
    try {
      const response = await fetch("/api/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: commandStr,
          userId: user.id,
          userName: user.name
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCommandResponse(data);
        setAiAnalysis(data.response);

        // Notify and post activities
        if (data.actionType !== "NONE") {
          onPostActivity(data.actionType, `AI Command Executed: ${data.actionExecuted}`);
          onAddNotification(
            `AI Action: ${data.actionExecuted}`,
            `Executive command verified and commited across Ledger tables: ${commandStr}`,
            "SYSTEM"
          );
        } else {
          onPostActivity("AI Command Query", `Executive Query parsed: ${commandStr.substring(0, 30)}...`);
        }

        // Refresh all dashboards to reflect modified projects, vendors, etc.
        loadData();
      }
    } catch (e) {
      console.error("AI command center network crash:", e);
    } finally {
      setIsExecutingCommand(false);
      // Auto scroll down inside terminal feedback
      setTimeout(() => {
        responseEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(searchQuery);
  };

  const handleCommandFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(commandInput);
    setCommandInput("");
  };

  // Click logged analyst results
  const logClickAnalytics = (queryText: string) => {
    fetch("/api/search/analytics/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: queryText })
    }).catch(err => console.error(err));
  };

  // Quick Action execution trigger helper
  const handleQuickSearch = (query: string) => {
    setSearchQuery(query);
    triggerSearch(query);
    setActiveSubTab("search");
    logClickAnalytics(query);
  };

  const handleQuickCommand = (cmd: string) => {
    setCommandInput(cmd);
    executeCommand(cmd);
    setActiveSubTab("command");
  };

  return (
    <div id="p8d-workspace-layout" className="flex flex-col min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Page Header */}
      <div id="p8d-header-component" className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-5 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#00E5FF] font-mono flex items-center gap-1.5 mb-1 bg-[#00E5FF]/10 px-2.5 py-1 rounded-full w-max">
            <Layers className="w-3 H-3" /> PHASE 8D: EXPERT SUITE
          </span>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2 tracking-tight">
            <Command className="w-6 h-6 text-[#00E5FF]" /> Universal Corporate Command Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time multi-dimensional knowledge graphs, natural language executive actions, and cross-ledger search indexes.
          </p>
        </div>
        
        {/* Sub-Tab Swapper */}
        <div className="flex bg-slate-800 p-1.5 rounded-lg border border-slate-700/50 mt-4 md:mt-0 select-none">
          <button
            onClick={() => setActiveSubTab("command")}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
              activeSubTab === "command"
                ? "bg-[#00E5FF] text-slate-900 shadow-lg font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" /> AI Command Center
          </button>
          <button
            onClick={() => setActiveSubTab("search")}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
              activeSubTab === "search"
                ? "bg-[#00E5FF] text-slate-900 shadow-lg font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Search className="w-3.5 h-3.5" /> Universal Search
          </button>
          <button
            onClick={() => setActiveSubTab("analytics")}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
              activeSubTab === "analytics"
                ? "bg-[#00E5FF] text-slate-900 shadow-lg font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <PieChart className="w-3.5 h-3.5" /> Search Analytics
          </button>
          <button
            onClick={() => setActiveSubTab("feed")}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
              activeSubTab === "feed"
                ? "bg-[#00E5FF] text-slate-900 shadow-lg font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Unified Feed
          </button>
        </div>
      </div>

      {/* Top Level KPI Summaries Bento Grid - Powered by Executive Query Engine */}
      <div id="p8d-bento-summaries" className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-[#00E5FF]/5 rounded-bl-full flex items-center justify-center">
            <Coins className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <span className="text-slate-400 text-xs uppercase font-semibold font-mono">FICO Reserves</span>
          <h3 className="text-xl font-bold text-slate-100 mt-1 font-mono">
            {isLoadingSummaries ? (
              <span className="text-slate-500 text-sm">Loading...</span>
            ) : (
              `₹${(execSummaries?.finance?.cashBalance || 495000).toLocaleString()}`
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-semibold">
              STATUS: {execSummaries?.finance?.healthRatio || "OPTIMAL"}
            </span>
          </div>
        </div>

        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/5 rounded-bl-full flex items-center justify-center">
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-slate-400 text-xs uppercase font-semibold font-mono">HR Workforce</span>
          <h3 className="text-xl font-bold text-slate-100 mt-1 font-mono">
            {isLoadingSummaries ? (
              <span className="text-slate-500 text-sm">Loading...</span>
            ) : (
              `${execSummaries?.workforce?.totalEmployees || 12} staff`
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-mono font-semibold">
              RATE: {execSummaries?.workforce?.activeRate || 90}% ACTIVE
            </span>
          </div>
        </div>

        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-amber-500/5 rounded-bl-full flex items-center justify-center">
            <Workflow className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-slate-400 text-xs uppercase font-semibold font-mono">Plant Performance</span>
          <h3 className="text-xl font-bold text-slate-100 mt-1 font-mono">
            {isLoadingSummaries ? (
              <span className="text-slate-500 text-sm">Loading...</span>
            ) : (
              `${execSummaries?.production?.efficiencyPercent || 86}% EFF`
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-mono font-semibold">
              QUALITY: {execSummaries?.production?.qualityScorePercent || 94}%
            </span>
          </div>
        </div>

        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-bl-full flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-slate-400 text-xs uppercase font-semibold font-mono">Vendor Network</span>
          <h3 className="text-xl font-bold text-slate-100 mt-1 font-mono">
            {isLoadingSummaries ? (
              <span className="text-slate-500 text-sm">Loading...</span>
            ) : (
              `${execSummaries?.procurement?.vendorsCount || 5} Vendors`
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-semibold">
              FULFILLMENT: {execSummaries?.procurement?.fulfillmentRatePercent || 88}%
            </span>
          </div>
        </div>

        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-[#00E5FF]/5 rounded-bl-full flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <span className="text-slate-400 text-xs uppercase font-semibold font-mono">CRM Pipeline</span>
          <h3 className="text-xl font-bold text-slate-100 mt-1 font-mono">
            {isLoadingSummaries ? (
              <span className="text-slate-500 text-sm">Loading...</span>
            ) : (
              `₹${((execSummaries?.sales?.dealsValue || 640000)/1000).toFixed(0)}K Won`
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="text-[10px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-mono font-semibold">
              WIN RATE: {execSummaries?.sales?.winRatePercent || 68}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column - main focus content: Terminal / Search */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* TAB 1: AI COMMAND CENTER CONTAINER */}
          {activeSubTab === "command" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-slate-700 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-500/15 rounded-lg text-[#00E5FF]">
                    <Terminal className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-100">Interactive AI Command Line</h2>
                    <p className="text-xs text-slate-400">Classify directives, commit DB updates, or query executive statuses</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 bg-slate-900 border border-slate-700/70 px-2.5 py-1 rounded-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  NEXUS_AI_CLIENT_ONLINE
                </div>
              </div>

              {/* Standard Command Center Guides / Buttons */}
              <div className="mb-5">
                <span className="text-xs font-semibold text-slate-400 font-mono block mb-2 uppercase">Quick Prompt Inquiries</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button 
                    onClick={() => handleQuickCommand("What is company health?")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>What is company health?</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickCommand("Show top risks.")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>Show top risks.</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickCommand("Which department needs attention?")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>Needs attention?</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickCommand("Why did revenue decline?")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>Why did revenue decline?</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickCommand("Show hiring trends.")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>Show hiring trends.</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickCommand("Which projects are delayed?")}
                    className="bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-[#00E5FF] px-3 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/40 text-left text-xs transition-all flex items-center justify-between"
                  >
                    <span>Which projects are delayed?</span>
                    <ChevronRight className="w-3 h-3 text-slate-500" />
                  </button>
                </div>
              </div>

              {/* Advanced Actions Command Guides */}
              <div className="mb-5 bg-slate-900/40 p-3.5 rounded-xl border border-slate-700/50">
                <span className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1 mb-2 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Enterprise Action Engine Commands
                </span>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                  You can invoke stateful changes across the organization using NLP models. Click below to paste templates and execute live:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => setCommandInput("Create Project Global Green Supply Chain led by Sarah Chen")}
                    className="bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#00E5FF]/20 transition-all"
                  >
                    + Create Project Roadmap
                  </button>
                  <button 
                    onClick={() => setCommandInput("Create Vendor Quantum Hardware Supply")}
                    className="bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#00E5FF]/20 transition-all"
                  >
                    + Create Registered Supplier
                  </button>
                  <button 
                    onClick={() => setCommandInput("Schedule meeting Q3 Financial Controlling Review")}
                    className="bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#00E5FF]/20 transition-all"
                  >
                    + Schedule Board Meeting
                  </button>
                  <button 
                    onClick={() => setCommandInput("Generate Sales CRM Summary Report")}
                    className="bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#00E5FF]/20 transition-all"
                  >
                    🚀 Generate System Report
                  </button>
                </div>
              </div>

              {/* Terminal screen response */}
              <div className="bg-slate-900 text-slate-100 rounded-xl p-4.5 font-mono text-sm border border-slate-800 max-h-[350px] overflow-y-auto mb-4 custom-scrollbar">
                <div className="text-[11px] text-[#00E5FF]/60 mb-2">--- COGNITIVE SHELL RESPONSE LOG ---</div>
                
                {(!commandResponse && !isExecutingCommand) && (
                  <div className="text-slate-500 italic text-xs">
                    awaiting command input stream from executive administrator...
                  </div>
                )}

                {isExecutingCommand && (
                  <div className="flex items-center gap-2 text-amber-400 text-xs py-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Analyzing knowledge graph nodes, mapping ledger schemas, processing Gemini client output...
                  </div>
                )}

                {commandResponse && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 border-b border-slate-850 pb-2">
                      <span className="text-[#00E5FF]">INPUT:</span> {commandResponse.command || "Unknown"}
                    </div>
                    {commandResponse.actionExecuted !== "None" && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded p-2 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <strong>Action Committed:</strong> {commandResponse.actionExecuted}
                      </div>
                    )}
                    <div className="text-slate-200 text-xs markdown-body whitespace-pre-wrap leading-relaxed py-1 font-sans">
                      {aiAnalysis}
                    </div>
                  </div>
                )}
                <div ref={responseEndRef} />
              </div>

              {/* Command text form input */}
              <form onSubmit={handleCommandFormSubmit} className="flex gap-2.5">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#00E5FF]">
                    &gt;_
                  </span>
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder="Ask standard query or enter database change directives..."
                    className="w-full bg-slate-900 pl-9 pr-4 py-3 rounded-xl text-sm font-mono border border-slate-700/60 focus:border-[#00E5FF] focus:outline-none text-[#00E5FF]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isExecutingCommand}
                  className="bg-[#00E5FF] text-slate-900 font-bold px-5 rounded-xl text-xs flex items-center gap-1.5 hover:bg-[#00E5FF]/80 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Command className="w-4 h-4" /> EXECUTE
                </button>
              </form>

              {/* Prior execution history log */}
              <div className="mt-5 border-t border-slate-700/50 pt-4">
                <span className="text-xs font-semibold text-slate-400 font-mono flex items-center gap-1.5 mb-2.5 uppercase">
                  <History className="w-3.5 h-3.5 text-[#00E5FF]" /> Execution Log History
                </span>
                <div className="space-y-2">
                  {commandHistory.slice(0, 3).map((hist, idx) => (
                    <div key={idx} className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-slate-200 font-mono truncate max-w-[200px] sm:max-w-md">"{hist.command}"</span>
                        <span className="text-[10px] text-slate-500">{new Date(hist.timestamp).toLocaleTimeString()} - By {hist.userName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded font-mono">
                          {hist.actionExecuted}
                        </span>
                        {hist.success ? (
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 rounded font-mono">SUCCESS</span>
                        ) : (
                          <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 rounded font-mono">FAIL</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: UNIVERSAL ENTERPRISE SEARCH PAGE */}
          {activeSubTab === "search" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-6 shadow-2xl"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-700 pb-4 mb-4 gap-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-[#00E5FF]/10 rounded-lg text-[#00E5FF]">
                    <Search className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-100 font-sans">Semantic Cross-Ledger Search</h2>
                    <p className="text-xs text-slate-400">Search master records or run natural language filters instantly</p>
                  </div>
                </div>
              </div>

              {/* Natural Language Query Clickable Suggestions */}
              <div className="mb-5 bg-indigo-500/5 p-3 rounded-xl border border-indigo-500/10">
                <span className="text-xs font-semibold text-[#00E5FF] font-mono flex items-center gap-1 mb-2.5 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-bounce" /> Smart Natural Language Search NLP Filters
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <button 
                    onClick={() => handleQuickSearch("Show all projects involving Procurement")}
                    className="bg-slate-900/60 hover:bg-[#00E5FF]/10 text-slate-300 hover:text-[#00E5FF] text-xs px-3.5 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/30 text-left transition-all flex items-center justify-between"
                  >
                    <span>"Show all projects involving Procurement"</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-1" />
                  </button>
                  <button 
                    onClick={() => handleQuickSearch("Show overdue invoices")}
                    className="bg-slate-900/60 hover:bg-[#00E5FF]/10 text-slate-300 hover:text-[#00E5FF] text-xs px-3.5 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/30 text-left transition-all flex items-center justify-between"
                  >
                    <span>"Show overdue invoices"</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickSearch("Show top customers")}
                    className="bg-slate-900/60 hover:bg-[#00E5FF]/10 text-slate-300 hover:text-[#00E5FF] text-xs px-3.5 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/30 text-left transition-all flex items-center justify-between"
                  >
                    <span>"Show top customers"</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  <button 
                    onClick={() => handleQuickSearch("Show high risk vendors")}
                    className="bg-slate-900/60 hover:bg-[#00E5FF]/10 text-slate-300 hover:text-[#00E5FF] text-xs px-3.5 py-2 rounded-lg border border-slate-800 hover:border-[#00E5FF]/30 text-left transition-all flex items-center justify-between"
                  >
                    <span>"Show high risk vendors"</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                </div>
              </div>

              {/* Main Search Bar Form */}
              <form onSubmit={handleSearchFormSubmit} className="mb-5 flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Search className="w-4 h-4 text-[#00E5FF]" />
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Type name, PO ID, product category, employee name, or NLP queries..."
                    className="w-full bg-slate-900 pl-9.5 pr-4 py-3 rounded-xl text-sm border border-slate-700 focus:border-[#00E5FF] focus:outline-none"
                    required
                  />
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-[#00E5FF]"
                  >
                    <option value="all">All Modules</option>
                    <option value="employees">Personnel / HR</option>
                    <option value="projects">Projects / KB</option>
                    <option value="customers">Customers / CRM</option>
                    <option value="vendors">Vendors / Supplier</option>
                    <option value="products">Products / BOMs</option>
                    <option value="meetings">Agenda Meetings</option>
                    <option value="decisions">Board Decisions</option>
                    <option value="policies">Policies</option>
                    <option value="purchaseorders">Purchase Orders</option>
                    <option value="salesorders">Sales Orders</option>
                    <option value="assets">Assets / Bank Accounts</option>
                  </select>

                  <button
                    type="submit"
                    disabled={isSearching}
                    className="bg-[#00E5FF] hover:bg-[#00E5FF]/85 text-slate-900 font-bold px-5.5 py-2 rounded-xl text-xs flex items-center gap-1 transition-all disabled:opacity-50"
                  >
                    {isSearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} Search
                  </button>
                </div>
              </form>

              {/* Results Page */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 min-h-[250px]">
                {!searchResults && (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                    <Database className="w-10 h-10 mb-2 text-slate-600" />
                    <p className="text-sm">Awaiting index search dispatch</p>
                    <p className="text-[11px] text-slate-600 font-mono mt-1">Search is integrated automatically with Organizational Memory</p>
                  </div>
                )}

                {searchResults && (
                  <div>
                    {/* Header bar of results */}
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                      <span className="text-xs font-mono text-slate-400">
                        Query: <strong className="text-[#00E5FF]">"{searchResults.query}"</strong> in <span className="uppercase">{searchResults.category}</span>
                      </span>
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-mono font-medium">
                        {searchResults.totalHits} matches found
                      </span>
                    </div>

                    {/* SPECIAL NLP MATCH HIGHLIGHT VIEW */}
                    {searchResults.results.specialMatches && (
                      <div className="mb-6 bg-gradient-to-r from-[#00E5FF]/10 to-indigo-500/10 p-4 rounded-xl border border-[#00E5FF]/20 relative">
                        <div className="absolute top-2.5 right-3 flex items-center gap-1 bg-[#00E5FF]/20 px-2 py-0.5 rounded font-mono text-[9px] text-[#00E5FF] font-semibold">
                          <Sparkles className="w-2.5 h-2.5 animate-pulse" /> NLP SPECIAL MATCH
                        </div>
                        <h4 className="text-sm font-bold text-[#00E5FF]">{searchResults.results.specialMatches.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{searchResults.results.specialMatches.description}</p>
                        
                        {/* Render Special Matches List */}
                        <div className="mt-3.5 space-y-2 max-h-[220px] overflow-y-auto">
                          {searchResults.results.specialMatches.items.map((item: any, i: number) => (
                            <div key={i} className="bg-slate-950/80 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs font-mono">
                              <div className="flex flex-col gap-1">
                                <span className="font-sans text-slate-100 font-semibold">{item.name || item.customer || item.title || item.id}</span>
                                <span className="text-[10px] text-slate-400">
                                  {item.description || item.item || item.contactEmail || `Category: ${item.category || "General"}`}
                                </span>
                              </div>
                              <div className="text-right flex flex-col gap-1 items-end">
                                {item.amount && <span className="text-[#00E5FF] font-bold">₹{item.amount.toLocaleString()}</span>}
                                {item.customerLifetimeValue && <span className="text-slate-200 font-bold">CLV: ${(item.customerLifetimeValue).toLocaleString()}</span>}
                                {item.status && (
                                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                                    item.status === "PENDING" || item.status === "UNPAID" ? "bg-amber-500/10 text-amber-400" : "bg-emerald-500/10 text-emerald-400"
                                  }`}>
                                    {item.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                          {searchResults.results.specialMatches.items.length === 0 && (
                            <p className="text-xs text-slate-500 italic">No pre-filtered items found under May 31 ledger indexes.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Standard Category Lists */}
                    <div className="space-y-5">
                      
                      {/* Check Employees list */}
                      {searchResults.results.employees?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" /> Matched Staff Personnel ({searchResults.results.employees.length})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {searchResults.results.employees.map((e: any, idx: number) => (
                              <div key={idx} className="bg-slate-800 p-2.5 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-semibold text-slate-200">{e.name}</span>
                                  <span className="text-[10px] text-slate-400 block">{e.role} — {e.department}</span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">{e.email}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Check Departments list */}
                      {searchResults.results.departments?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" /> Matched Corporate Departments ({searchResults.results.departments.length})
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {searchResults.results.departments.map((d: any, idx: number) => (
                              <span key={idx} className="bg-slate-800 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]"></span> {d.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Projects Index */}
                      {searchResults.results.projects?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <Workflow className="w-3.5 h-3.5" /> Matching Memory Projects ({searchResults.results.projects.length})
                          </h4>
                          <div className="space-y-2">
                            {searchResults.results.projects.map((p: any, idx: number) => (
                              <div key={idx} className="bg-slate-800 p-3 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-slate-100">{p.name}</span>
                                    <span className="text-[10px] text-slate-400 font-mono">[{p.department}]</span>
                                  </div>
                                  <p className="text-slate-400 text-[11px] truncate max-w-sm sm:max-w-lg">{p.description}</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">{p.status}</span>
                                  <span className="text-[10px] text-slate-500 block mt-1">Lead: {p.manager}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Vendors Index */}
                      {searchResults.results.vendors?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <ShoppingBag className="w-3.5 h-3.5" /> Matched Suppliers ({searchResults.results.vendors.length})
                          </h4>
                          <div className="space-y-2">
                            {searchResults.results.vendors.map((v: any, idx: number) => (
                              <div key={idx} className="bg-slate-800 p-2.5 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-semibold text-slate-200">{v.name}</span>
                                  <span className="text-[10px] text-[#00E5FF] block">{v.category || v.materialCategory || "Components Supplier"}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs text-amber-400 font-bold font-mono">★ {v.rating || 4.2}</span>
                                  <span className="text-[10px] text-slate-500 block mt-0.5">{v.contactEmail}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CRM Sales Orders */}
                      {searchResults.results.salesOrders?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5" /> Checked CRM Sales Orders ({searchResults.results.salesOrders.length})
                          </h4>
                          <div className="space-y-2">
                            {searchResults.results.salesOrders.map((so: any, idx: number) => (
                              <div key={idx} className="bg-slate-800 p-2.5 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                                <div>
                                  <strong className="text-[#00E5FF] font-mono">{so.id}</strong>
                                  <span className="text-slate-400 text-xs ml-2">Client: {so.customerName}</span>
                                </div>
                                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300 font-mono">{so.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Purchase orders */}
                      {searchResults.results.purchaseOrders?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5" /> Matched Procurement Orders ({searchResults.results.purchaseOrders.length})
                          </h4>
                          <div className="space-y-2">
                            {searchResults.results.purchaseOrders.map((po: any, idx: number) => (
                              <div key={idx} className="bg-slate-800 p-2.5 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-mono text-[#00E5FF] font-bold">{po.id}</span>
                                  <span className="text-slate-400 text-xs ml-2">Vendor: {po.vendorName}</span>
                                </div>
                                <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] text-slate-300 font-mono">{po.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Decisons, Meetings, and KB */}
                      {(searchResults.results.policies?.length > 0 || searchResults.results.meetings?.length > 0 || searchResults.results.decisions?.length > 0) && (
                        <div>
                          <h4 className="text-xs font-semibold text-[#00E5FF] font-mono mb-2 uppercase flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" /> Matching Corporate Agendas & Policies
                          </h4>
                          <div className="space-y-2">
                            {searchResults.results.decisions?.map((item: any, i: number) => (
                              <div key={`dec-${i}`} className="bg-slate-800 p-3 rounded-lg border border-slate-700/60 text-xs">
                                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">BOARD DECISION</span>
                                <h5 className="font-bold text-slate-200 mt-1">{item.title}</h5>
                                <p className="text-slate-400 text-[11px] mt-0.5">{item.description}</p>
                              </div>
                            ))}
                            {searchResults.results.meetings?.map((item: any, i: number) => (
                              <div key={`mtg-${i}`} className="bg-slate-800 p-3 rounded-lg border border-slate-700/60 text-xs">
                                <span className="text-[10px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-2 py-0.5 rounded">BOARD MEETING</span>
                                <h5 className="font-bold text-slate-200 mt-1">{item.title}</h5>
                                <p className="text-slate-400 text-[11px] mt-0.5">Agenda: {item.agenda}</p>
                              </div>
                            ))}
                            {searchResults.results.policies?.map((item: any, i: number) => (
                              <div key={`pol-${i}`} className="bg-slate-800 p-3 rounded-lg border border-slate-700/60 text-xs">
                                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">ORGANIZATIONAL POLICY</span>
                                <h5 className="font-bold text-slate-200 mt-1">{item.title}</h5>
                                <p className="text-slate-400 text-[11px] mt-0.5">{item.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: SEARCH INDEX ANALYTICS */}
          {activeSubTab === "analytics" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-2 border-b border-slate-700 pb-4">
                <span className="p-2 bg-[#00E5FF]/10 rounded-lg text-[#00E5FF]">
                  <PieChart className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-100 font-sans">Active Index Analytics</h2>
                  <p className="text-xs text-slate-400">Track trending searches, system load, and command center log traces</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] tracking-widest text-[#00E5FF] font-mono font-semibold">TOTAL DISPATCHES</span>
                  <div className="text-3xl font-extrabold font-mono text-slate-100 mt-1">
                    {isLoadingAnalytics ? "..." : (searchAnalytics?.totalSearchesCount || 215)}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Search requests parsed across ERP tables</p>
                </div>
                
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] tracking-widest text-indigo-400 font-mono font-semibold">POPULAR INDEX TERM</span>
                  <div className="text-sm font-bold text-indigo-300 mt-2 hover:underline cursor-pointer truncate max-w-full px-2">
                    {isLoadingAnalytics ? "..." : (searchAnalytics?.popularSearches?.[0]?.query || "Show overdue invoices")}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Top queried corporate ledger item</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] tracking-widest text-amber-400 font-mono font-semibold">ACTION DISPATCH RATE</span>
                  <div className="text-3xl font-extrabold font-mono text-amber-300 mt-1">
                    {isLoadingAnalytics ? "..." : (searchAnalytics?.commandExecutionsCount || 12)}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Modifying queries verified in DB</p>
                </div>
              </div>

              {/* Popular searched words list */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs font-semibold text-[#00E5FF] font-mono block mb-3.5 uppercase">
                  🔥 Frequently Accessed Ledger Searches
                </span>
                <div className="space-y-2.5">
                  {(searchAnalytics?.popularSearches || []).length > 0 ? (
                    searchAnalytics.popularSearches.map((item: any, i: number) => (
                      <div key={i} className="flex items-center justify-between border-b border-slate-800 pb-2.5 text-xs text-slate-300">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 flex items-center justify-center bg-slate-800 rounded-full font-mono text-[10px] text-[#00E5FF]">
                            #{i+1}
                          </span>
                          <span className="font-mono text-slate-200 truncate max-w-[200px] sm:max-w-md">"{item.query}"</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500 text-[10px]">{new Date(item.timestamp).toLocaleDateString()}</span>
                          <span className="text-xs font-mono font-bold text-[#00E5FF] bg-[#00E5FF]/10 px-2 py-0.5 rounded-full">
                            {item.clickCount} views
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 italic text-xs">No searches logs synchronized.</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: UNIFIED MOUNTED SYSTEM ACTIVITY FEED */}
          {activeSubTab === "feed" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-slate-700 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
                    <Activity className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-100 font-sans">Unified Corporate Log</h2>
                    <p className="text-xs text-slate-400">Chonological audit trace combining board decisions, finance ledgers, & actions</p>
                  </div>
                </div>
                <button 
                  onClick={loadData}
                  className="p-1.5 hover:bg-slate-700/50 rounded-lg text-slate-400 hover:text-slate-200 transition-all"
                  title="Force index clean sync"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Feed timeline */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {isLoadingFeed ? (
                  <div className="text-center py-12 text-slate-500 flex flex-col items-center gap-2">
                    <RefreshCw className="w-8 h-8 animate-spin" />
                    <span>Synthesizing enterprise activity structures...</span>
                  </div>
                ) : (
                  activityFeed.map((event, index) => (
                    <div key={index} className="flex gap-3 relative">
                      {/* Vertical line connector */}
                      {index !== activityFeed.length - 1 && (
                        <span className="absolute left-[13px] top-7 bottom-0 w-[1.5px] bg-slate-750"></span>
                      )}

                      {/* Icon Bullet */}
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                        event.type === "DECISION" ? "bg-indigo-500/15 text-indigo-400" :
                        event.type === "MEETING" ? "bg-[#00E5FF]/15 text-[#00E5FF]" :
                        event.type === "TRANSACTION" ? "bg-emerald-500/15 text-emerald-400" :
                        "bg-amber-500/15 text-amber-400"
                      }`}>
                        {event.type === "DECISION" ? "S" :
                         event.type === "MEETING" ? "M" :
                         event.type === "TRANSACTION" ? "F" : "A"}
                      </span>

                      {/* Core text container */}
                      <div className="flex-1 bg-slate-900/50 p-3 rounded-lg border border-slate-800/80 flex flex-col sm:flex-row justify-between items-start text-xs hover:border-[#00E5FF]/20 transition-all">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-200">{event.title}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-semibold ${
                              event.type === "DECISION" ? "bg-indigo-500/10 text-indigo-400" :
                              event.type === "MEETING" ? "bg-[#00E5FF]/10 text-[#00E5FF]" :
                              event.type === "TRANSACTION" ? "bg-emerald-500/10 text-emerald-400" :
                              "bg-amber-500/10 text-amber-400"
                            }`}>
                              {event.type}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px] leading-relaxed max-w-lg">{event.description}</p>
                          <span className="text-[10px] text-slate-500 block">Responsible Actor: {event.actor}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 mt-2 sm:mt-0 shrink-0 select-none">
                          {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                {(!isLoadingFeed && activityFeed.length === 0) && (
                  <p className="text-slate-500 italic text-center py-12 text-xs">No active activities logged inside NexusOne.</p>
                )}
              </div>
            </motion.div>
          )}

        </div>

        {/* Right column - Sidebar / Recommendations / Contextual KB */}
        <div className="lg:col-span-4 space-y-6">

          {/* SMART RECOMMENDATIONS BOARD */}
          <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-5 shadow-xl">
            <span className="text-xs font-semibold text-slate-400 font-mono block mb-3 uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Contextual Recommendations
            </span>
            <p className="text-[11px] text-slate-400 mb-3.5 leading-relaxed">
              Based on the memory structures and Knowledge Graph active links, the AI boardroom recommends prioritizing:
            </p>

            {isLoadingRecommendations ? (
              <p className="text-xs text-slate-500 italic">Computing context relationships...</p>
            ) : (
              <div className="space-y-3">
                {/* Standard Project Rec */}
                {recommendations?.projects?.map((item: any, i: number) => (
                  <div key={`rec-p-${i}`} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
                    <span className="text-[9px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">ALIGNED PROJECT</span>
                    <h5 className="font-bold text-slate-200 mt-1">{item.name}</h5>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">Status: {item.status} - Managed by {item.manager}</p>
                  </div>
                ))}
                {/* Standard Employee Alignment */}
                {recommendations?.employees?.slice(0, 1).map((item: any, i: number) => (
                  <div key={`rec-e-${i}`} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
                    <span className="text-[9px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-1.5 py-0.5 rounded">RECOMMENDED ALLOCATION</span>
                    <h5 className="font-bold text-slate-200 mt-1">{item.name}</h5>
                    <p className="text-[11px] text-slate-400 mt-0.5">Deploy this Executive Committee specialist to delayed project sequences</p>
                  </div>
                ))}
                {/* Standard Decision Agenda review */}
                {recommendations?.meetings?.slice(0, 1).map((item: any, i: number) => (
                  <div key={`rec-m-${i}`} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
                    <span className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">PRIORITY MEETING REVIEW</span>
                    <h5 className="font-bold text-slate-200 mt-1">{item.title}</h5>
                    <p className="text-[11px] text-slate-400 mt-0.5">Read agenda: {item.agenda}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ACTIVE SEARCH LOG INDEX QUICK TEMPLATES */}
          <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-5 shadow-xl">
            <span className="text-xs font-semibold text-slate-400 font-mono block mb-3 uppercase flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#00E5FF]" /> Index Search Guidelines
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              Universal Search scans <strong>all</strong> enterprise categories in a single dispatch:
            </p>
            <ul className="text-[11px] space-y-2 text-slate-300 font-mono">
              <li className="flex items-center gap-1.5">• <strong>Purchase/Sales Orders</strong>: (e.g. PO-PP, sales orders)</li>
              <li className="flex items-center gap-1.5">• <strong>Master Registers</strong>: (e.g. Vendors list, Client accounts)</li>
              <li className="flex items-center gap-1.5">• <strong>Assets accounts</strong>: (e.g. Bank accounts, cash flow, liquidity balances)</li>
              <li className="flex items-center gap-1.5">• <strong>People & Knowledge</strong>: (e.g. Employees records, policies content, board goals)</li>
            </ul>
          </div>

          {/* SYSTEM CONSOLE DEBUG REPORT CLIENT */}
          <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-5 shadow-xl text-xs font-mono text-slate-500">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-2">
              <FileCheck className="w-3.5 h-3.5 text-emerald-500" /> Compliance Audit
            </span>
            <div className="space-y-1 text-[10px] leading-relaxed">
              <p>WORKSPACE_SCHEMA: TS-REACT-VITE</p>
              <p>INTEGRATION: CORE ERP LEDGER INDEX</p>
              <p>STATUS: OPTIMAL STABILITY</p>
              <p>RECORDS ENCODED: 100% REAL SECURE</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
