/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Activity, 
  Settings, 
  TrendingUp, 
  Users, 
  Workflow, 
  ShieldAlert, 
  Play, 
  Sparkles, 
  ArrowRight, 
  Coins, 
  Briefcase, 
  Database, 
  ShoppingBag, 
  Factory, 
  Warehouse, 
  Scale, 
  HelpCircle,
  RefreshCw,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Info
} from "lucide-react";
import { User } from "../types";
import { motion } from "motion/react";

interface DigitalTwinWorkspaceProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, desc: string, category: "FINANCE" | "SALES" | "PROCUREMENT" | "HR" | "SYSTEM") => void;
}

export default function DigitalTwinWorkspace({ 
  user, 
  onPostActivity, 
  onAddNotification 
}: DigitalTwinWorkspaceProps) {
  // Navigation tabs
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"map" | "departments" | "risks" | "simulation">("map");
  const [selectedDeptTwin, setSelectedDeptTwin] = useState<"finance" | "procurement" | "sales" | "hr" | "production">("finance");
  
  // Real-time metrics states
  const [loading, setLoading] = useState<boolean>(true);
  const [healthData, setHealthData] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  // Simulation controls states
  const [simParams, setSimParams] = useState({
    budgetIncrease: 0,
    workforceExpansion: 0,
    productionGrowth: 0,
    vendorChanges: 0,
    revenueGrowth: 0
  });
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  // AI Analyst state
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [analyzing, setAnalyzing] = useState<boolean>(false);

  // Load baseline digital twin metrics
  const fetchHealthState = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/twin/health");
      if (!res.ok) throw new Error("Could not fetch digital twin telemetry");
      const data = await res.json();
      setHealthData(data);
      
      // Default node selection is FICO department
      const ficoModel = data.models?.find((m: any) => m.id === "dept-fico");
      setSelectedNode(ficoModel || data.models?.[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealthState();
  }, []);

  // Trigger mathematical simulation
  const runSimulation = async () => {
    try {
      setSimulating(true);
      const res = await fetch("/api/twin/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(simParams)
      });
      if (!res.ok) throw new Error("Simulation execution failed");
      const result = await res.json();
      setSimulationResult(result);
      onPostActivity(
        "Digital Twin Simulation", 
        `Executed predictive simulation with budget:${simParams.budgetIncrease}%, staff:+${simParams.workforceExpansion}, prod:+${simParams.productionGrowth}%, revenue:+${simParams.revenueGrowth}%`
      );
      onAddNotification(
        "Twin Model Simulated",
        `New predictive Enterprise overall score calculated at ${result.predictedScore}/100. Check bottlenecks.`,
        "SYSTEM"
      );
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  // Trigger AI Executive Analysis
  const runAiAnalysis = async () => {
    if (!healthData) return;
    try {
      setAnalyzing(true);
      const payload = {
        overallScore: simulationResult ? simulationResult.predictedScore : healthData.metrics.overallScore,
        financeScore: simulationResult ? simulationResult.categoryPredictions.finance : healthData.metrics.financeScore,
        opsScore: simulationResult ? simulationResult.categoryPredictions.ops : healthData.metrics.opsScore,
        workforceScore: simulationResult ? simulationResult.categoryPredictions.workforce : healthData.metrics.workforceScore,
        productionScore: simulationResult ? simulationResult.categoryPredictions.production : healthData.metrics.productionScore,
        customerScore: simulationResult ? simulationResult.categoryPredictions.customer : healthData.metrics.customerScore,
        simulationState: simulationResult ? simParams : null
      };

      const res = await fetch("/api/twin/analyst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("AI Advisor failed");
      const responseData = await res.json();
      setAiAnalysis(responseData.analysis);
      onPostActivity("Digital Twin AI Analyst", "Consulted AI Board Advisor for real-time risk optimizations.");
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Reset simulation states
  const resetSimulation = () => {
    setSimParams({
      budgetIncrease: 0,
      workforceExpansion: 0,
      productionGrowth: 0,
      vendorChanges: 0,
      revenueGrowth: 0
    });
    setSimulationResult(null);
    setAiAnalysis("");
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-radial from-[#151335] to-[#040409] text-indigo-200 gap-4 p-8">
        <RefreshCw className="w-12 h-12 animate-spin text-indigo-400" />
        <p className="text-sm font-semibold tracking-wider uppercase font-mono animate-pulse">
          Synchronizing Corp Digital Twin Telemetry...
        </p>
      </div>
    );
  }

  const metrics = healthData?.metrics || { overallScore: 80 };
  const raw = metrics.rawMetrics || {};

  return (
    <div id="digital-twin-core-workspace" className="flex-1 flex flex-col overflow-y-auto bg-gradient-to-b from-[#0a091e] to-[#020206] text-slate-100 min-h-full font-sans">
      
      {/* Workspace Header Dashboard */}
      <header className="p-8 border-b border-indigo-950/45 bg-black/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase font-mono">
              Phase 8C Real-Time Simulation Space
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 bg-gradient-to-r from-white via-indigo-200 to-blue-400 bg-clip-text text-transparent">
            Enterprise Digital Twin Workspace
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-semibold">
            Interactive visual replicate of FICO budget flows, procurement routes, CRM client pipelines, HCM staffing, and manufacturing shopfloors.
          </p>
        </div>

        {/* Corporate Health Telemetry */}
        <div className="flex items-center gap-4 bg-indigo-950/20 border border-indigo-900/30 px-5 py-3 rounded-2xl">
          <div className="relative flex items-center justify-center w-14 h-14">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="24"
                className="stroke-indigo-950/80 fill-none"
                strokeWidth="4.5"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                className={`stroke-indigo-500 fill-none transition-all duration-1000`}
                strokeWidth="4.5"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - (simulationResult ? simulationResult.predictedScore : metrics.overallScore) / 100)}
              />
            </svg>
            <span className="absolute text-sm font-extrabold font-mono text-white">
              {simulationResult ? simulationResult.predictedScore : metrics.overallScore}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <p className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase font-mono">
                Telemetry Synced
              </p>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Enterprise Score</p>
            <p className="text-[10px] text-indigo-400 font-bold font-mono mt-0.5">
              {simulationResult ? "SIMULATION MODE ACTIVE" : "REAL-TIME ERP INPUTS"}
            </p>
          </div>
        </div>
      </header>

      {/* Tabs Menu Selection */}
      <section className="px-8 border-b border-indigo-950/40 bg-black/15 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveWorkspaceTab("map")}
            className={`py-4 px-2 text-xs font-bold font-sans relative transition-all border-b-2 hover:cursor-pointer ${
              activeWorkspaceTab === "map" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-400 hover:text-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5" />
              Dynamic Enterprise Map
            </span>
          </button>

          <button
            onClick={() => setActiveWorkspaceTab("departments")}
            className={`py-4 px-2 text-xs font-bold font-sans relative transition-all border-b-2 hover:cursor-pointer ${
              activeWorkspaceTab === "departments" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-400 hover:text-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Settings className="w-3.5 h-3.5" />
              Department Twins & Lifecycles
            </span>
          </button>

          <button
            onClick={() => setActiveWorkspaceTab("risks")}
            className={`py-4 px-2 text-xs font-bold font-sans relative transition-all border-b-2 hover:cursor-pointer ${
              activeWorkspaceTab === "risks" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-400 hover:text-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              Risk Heatmaps
            </span>
          </button>

          <button
            onClick={() => setActiveWorkspaceTab("simulation")}
            className={`py-4 px-2 text-xs font-bold font-sans relative transition-all border-b-2 hover:cursor-pointer ${
              activeWorkspaceTab === "simulation" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-400 hover:text-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Play className="w-3.5 h-3.5" />
              Operations Simulator
            </span>
          </button>
        </div>

        {/* Refresh Sync */}
        <button
          onClick={fetchHealthState}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-950/40 border border-indigo-900/30 text-indigo-400 hover:text-white rounded-lg text-[10px] font-bold font-mono transition-all uppercase hover:cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Force Refresh</span>
        </button>
      </section>

      {/* Main Workspace Frame container */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* TAB 1: DYNAMIC ENTERPRISE MAP AND CORE CONFLICT BLOCKS */}
        {activeWorkspaceTab === "map" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Dynamic Map Tree structure */}
            <div className="lg:col-span-2 bg-[#0c0a22]/40 border border-indigo-950/40 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden min-h-[500px]">
              
              <div className="absolute top-0 left-0 w-full p-4 flex items-center justify-between border-b border-indigo-950/30 bg-black/5 bg-opacity-20 z-10">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider font-sans text-slate-200">
                    Active Corporative Multiplex Graph
                  </span>
                </div>
                <div className="text-[10px] text-indigo-400 font-mono">
                  Interactive Node Mapping (Click to drill down)
                </div>
              </div>

              {/* Vector canvas node space layout */}
              <div className="flex-1 flex items-center justify-center relative mt-12 py-10">
                
                {/* Connector Laser vectors SVG render */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                  {/* FICO -> Procurement line */}
                  <line x1="20%" y1="20%" x2="50%" y2="20%" stroke="#4f46e5" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_15s_linear_infinite]" />
                  <text x="35%" y="16%" className="fill-indigo-400 text-[9px] font-mono font-bold" textAnchor="middle">BUDGETS</text>

                  {/* Procurement -> Production line */}
                  <line x1="50%" y1="20%" x2="50%" y2="55%" stroke="#3b82f6" strokeWidth="2.5" />
                  <text x="53%" y="38%" className="fill-blue-400 text-[9px] font-mono font-semibold">FEED MATERIALS</text>

                  {/* Production -> Sales CRM line */}
                  <line x1="50%" y1="55%" x2="20%" y2="80%" stroke="#10b981" strokeWidth="2" />
                  <text x="32%" y="68%" className="fill-emerald-400 text-[9px] font-mono font-semibold" textAnchor="middle">STOCK DELIVERIES</text>

                  {/* Sales CRM -> FICO Treasury */}
                  <line x1="20%" y1="80%" x2="20%" y2="20%" stroke="#f59e0b" strokeWidth="2.5" />
                  <text x="14%" y="50%" className="fill-amber-400 text-[9px] font-mono font-bold" textAnchor="middle">REVENUE FLOW</text>

                  {/* HR HCM supporting line */}
                  <line x1="80%" y1="50%" x2="50%" y2="55%" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="4,4" />
                  <text x="68%" y="51%" className="fill-violet-400 text-[9px] font-mono font-semibold" textAnchor="middle">MANS SHIFTS</text>
                </svg>

                {/* Nodes rendering as elements */}
                <div className="relative w-full h-full min-h-[350px]">
                  
                  {/* Node 1: FICO */}
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedNode({ id: "dept-fico", name: "Financial Controlling Division", type: "Department", health: simulationResult ? simulationResult.categoryPredictions.finance : metrics.financeScore, metrics: { balance: raw.cashBalance, surplus: raw.monthlySurplus } })}
                    className={`absolute hover:cursor-pointer z-10 p-3.5 rounded-xl border flex flex-col gap-1 w-44 filter transition-all ${
                      selectedNode?.id === "dept-fico"
                        ? "bg-gradient-to-br from-indigo-900/60 to-indigo-950/80 border-indigo-500 shadow-xl shadow-indigo-500/10 scale-102"
                        : "bg-black/40 border-indigo-950/50 hover:border-indigo-800"
                    }`}
                    style={{ left: "10%", top: "5%" }}
                  >
                    <div className="flex items-center justify-between">
                      <Coins className="w-4 h-4 text-indigo-400" />
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-950/80 text-indigo-400">FICO</span>
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight mt-1.5">Finance Ledger</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-indigo-950/30 text-[10px]">
                      <span className="text-slate-400">Health Score</span>
                      <span className="font-mono font-bold text-indigo-300">
                        {simulationResult ? simulationResult.categoryPredictions.finance : metrics.financeScore}%
                      </span>
                    </div>
                  </motion.div>

                  {/* Node 2: Procurement MM */}
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedNode({ id: "dept-proc", name: "Procurement Supply Center", type: "Department", health: simulationResult ? simulationResult.categoryPredictions.ops : metrics.opsScore, metrics: { vendors: healthData?.models?.[1]?.metrics?.vendors || 3, rating: raw.avgVendorRating } })}
                    className={`absolute hover:cursor-pointer z-10 p-3.5 rounded-xl border flex flex-col gap-1 w-44 filter transition-all ${
                      selectedNode?.id === "dept-proc"
                        ? "bg-gradient-to-br from-blue-900/60 to-blue-950/80 border-blue-500 shadow-xl shadow-blue-500/10 scale-102"
                        : "bg-black/40 border-blue-950/50 hover:border-blue-800"
                    }`}
                    style={{ left: "40%", top: "5%" }}
                  >
                    <div className="flex items-center justify-between">
                      <ShoppingBag className="w-4 h-4 text-blue-400" />
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-400">MM</span>
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight mt-1.5">Procurement Hub</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-blue-950/30 text-[10px]">
                      <span className="text-slate-400">Health Score</span>
                      <span className="font-mono font-bold text-blue-300">
                        {simulationResult ? simulationResult.categoryPredictions.ops : metrics.opsScore}%
                      </span>
                    </div>
                  </motion.div>

                  {/* Node 3: HR HCM */}
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedNode({ id: "dept-hcm", name: "Human Capital Management", type: "Department", health: simulationResult ? simulationResult.categoryPredictions.workforce : metrics.workforceScore, metrics: { staff: raw.totalStaff, active: raw.activeStaff } })}
                    className={`absolute hover:cursor-pointer z-10 p-3.5 rounded-xl border flex flex-col gap-1 w-44 filter transition-all ${
                      selectedNode?.id === "dept-hcm"
                        ? "bg-gradient-to-br from-violet-900/60 to-violet-950/80 border-violet-500 shadow-xl shadow-violet-500/10 scale-102"
                        : "bg-black/40 border-violet-950/50 hover:border-violet-800"
                    }`}
                    style={{ left: "70%", top: "35%" }}
                  >
                    <div className="flex items-center justify-between">
                      <Users className="w-4 h-4 text-violet-400" />
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-violet-950/80 text-violet-400">HCM</span>
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight mt-1.5">Workforce & Staff</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-violet-950/30 text-[10px]">
                      <span className="text-slate-400">Health Score</span>
                      <span className="font-mono font-bold text-violet-300">
                        {simulationResult ? simulationResult.categoryPredictions.workforce : metrics.workforceScore}%
                      </span>
                    </div>
                  </motion.div>

                  {/* Node 4: Production PP */}
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedNode({ id: "dept-prod", name: "Manufacturing & Plant operations", type: "Department", health: simulationResult ? simulationResult.categoryPredictions.production : metrics.productionScore, metrics: { workCenters: healthData?.manufacturingUnits?.length || 5, efficiency: raw.avgWCEfficiency } })}
                    className={`absolute hover:cursor-pointer z-10 p-3.5 rounded-xl border flex flex-col gap-1 w-44 filter transition-all ${
                      selectedNode?.id === "dept-prod"
                        ? "bg-gradient-to-br from-violet-900/60 to-violet-950/80 border-indigo-500 shadow-xl shadow-indigo-500/10 scale-102"
                        : "bg-black/40 border-indigo-950/50 hover:border-indigo-800"
                    }`}
                    style={{ left: "40%", top: "45%" }}
                  >
                    <div className="flex items-center justify-between">
                      <Factory className="w-4 h-4 text-indigo-400" />
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-950/80 text-indigo-400">PP</span>
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight mt-1.5">Shopfloor Assembling</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-indigo-950/30 text-[10px]">
                      <span className="text-slate-400">Health Score</span>
                      <span className="font-mono font-bold text-indigo-300">
                        {simulationResult ? simulationResult.categoryPredictions.production : metrics.productionScore}%
                      </span>
                    </div>
                  </motion.div>

                  {/* Node 5: Sales SD */}
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedNode({ id: "dept-sales", name: "Global Sales Organization", type: "Department", health: simulationResult ? simulationResult.categoryPredictions.customer : metrics.customerScore, metrics: { deals: raw.totalDeals || 8, winRate: raw.dealWinRate || 68 } })}
                    className={`absolute hover:cursor-pointer z-10 p-3.5 rounded-xl border flex flex-col gap-1 w-44 filter transition-all ${
                      selectedNode?.id === "dept-sales"
                        ? "bg-gradient-to-br from-emerald-900/60 to-emerald-950/80 border-emerald-500 shadow-xl shadow-emerald-500/10 scale-102"
                        : "bg-black/40 border-emerald-950/50 hover:border-emerald-800"
                    }`}
                    style={{ left: "10%", top: "72%" }}
                  >
                    <div className="flex items-center justify-between">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-400">SD</span>
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight mt-1.5">Sales & CRM</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-emerald-950/30 text-[10px]">
                      <span className="text-slate-400">Health Score</span>
                      <span className="font-mono font-bold text-emerald-300">
                        {simulationResult ? simulationResult.categoryPredictions.customer : metrics.customerScore}%
                      </span>
                    </div>
                  </motion.div>

                </div>
              </div>

              {/* Warehouses & Manufacturing Units labels footers */}
              <div className="border-t border-indigo-950/35 pt-4 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-4 h-4 text-blue-400" />
                  <span>Stock Vaults: <strong className="text-white">3 Active Warehouses</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-indigo-400" />
                  <span>Manufacturing Center: <strong className="text-white">{healthData?.manufacturingUnits?.length || 4} Work Centers</strong></span>
                </div>
              </div>

            </div>

            {/* Selected corporate node metadata panel */}
            <div className="bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-indigo-950/30 pb-4 mb-4">
                  <span className="text-[10px] font-bold text-indigo-400 tracking-wider font-mono">
                    Node Inspector View
                  </span>
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
                </div>

                {selectedNode ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-950/85 text-indigo-400">
                        {selectedNode.type}
                      </span>
                      <h3 className="text-xl font-bold mt-2 text-white">
                        {selectedNode.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 font-semibold">
                        Real-time synchronization bounds with standard enterprise data models.
                      </p>
                    </div>

                    {/* Score detail */}
                    <div className="bg-slate-900/40 border border-slate-800/40 p-4 rounded-xl">
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-slate-400 font-semibold">Asset Node Integrity</span>
                        <span className="font-mono font-bold text-indigo-400">{selectedNode.health}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${selectedNode.health}%` }}
                        />
                      </div>
                    </div>

                    {/* Specific node key telemetry variables */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase font-mono">
                        Active Node Metrics
                      </span>
                      
                      {selectedNode.id === "dept-fico" && (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-indigo-950/30">
                            <span className="text-slate-400">Consolidated Cash Balance</span>
                            <span className="font-mono font-bold text-white">₹{selectedNode.metrics.balance?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-indigo-950/30">
                            <span className="text-slate-400">Standard Net Surplus</span>
                            <span className="font-mono font-bold text-emerald-400">+${selectedNode.metrics.surplus?.toLocaleString()}/mo</span>
                          </div>
                        </div>
                      )}

                      {selectedNode.id === "dept-proc" && (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-blue-950/30">
                            <span className="text-slate-400">Registered Suppliers</span>
                            <span className="font-mono font-bold text-white">{selectedNode.metrics.vendors} Vendors</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-blue-950/30">
                            <span className="text-slate-400">Avg Supplier Rating</span>
                            <span className="font-mono font-bold text-yellow-500">★ {selectedNode.metrics.rating?.toFixed(2)} / 5.0</span>
                          </div>
                        </div>
                      )}

                      {selectedNode.id === "dept-sales" && (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-emerald-950/30">
                            <span className="text-slate-400">Total CRM Pipeline Deals</span>
                            <span className="font-mono font-bold text-white">{selectedNode.metrics.deals} Contracts</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-emerald-950/30">
                            <span className="text-slate-400">Forecast Win Probability</span>
                            <span className="font-mono font-bold text-emerald-400">{selectedNode.metrics.winRate}% Average</span>
                          </div>
                        </div>
                      )}

                      {selectedNode.id === "dept-hcm" && (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-violet-950/30">
                            <span className="text-slate-400">Workforce Headcount</span>
                            <span className="font-mono font-bold text-white">{selectedNode.metrics.staff} Employees</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-violet-950/30">
                            <span className="text-slate-400">Currently On Duty</span>
                            <span className="font-mono font-bold text-indigo-400">{selectedNode.metrics.active} Active</span>
                          </div>
                        </div>
                      )}

                      {selectedNode.id === "dept-prod" && (
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-indigo-950/30">
                            <span className="text-slate-400">Operating Work Centers</span>
                            <span className="font-mono font-bold text-white">{selectedNode.metrics.workCenters} Units</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-black/20 border border-indigo-950/30">
                            <span className="text-slate-400">Average Efficiency Ratio</span>
                            <span className="font-mono font-bold text-indigo-400">{selectedNode.metrics.efficiency?.toFixed(1)}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                    <HelpCircle className="w-10 h-10 mb-2 stroke-1" />
                    <span className="text-xs">No Node Selected</span>
                  </div>
                )}
              </div>

              {/* Small instructions card block */}
              <div className="mt-6 pt-4 border-t border-indigo-950/30 flex items-start gap-2.5 bg-indigo-950/10 p-3 rounded-xl border border-indigo-900/20 text-slate-400 text-xs leading-relaxed font-semibold">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Double-clicking on a node allows you to simulate changes or alter their budget profiles instantly under the simulator screen.</span>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: INDIVIDUAL DEPARTMENT TWINS AND PROCESS FLOWS */}
        {activeWorkspaceTab === "departments" && (
          <div className="space-y-8">
            
            {/* Horizontal sub-tabs */}
            <div className="flex items-center gap-2 p-1 bg-indigo-950/40 border border-indigo-950/60 rounded-xl w-max">
              <button
                onClick={() => setSelectedDeptTwin("finance")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:cursor-pointer ${
                  selectedDeptTwin === "finance" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" : "text-slate-400 hover:text-white"
                }`}
              >
                Finance FICO Twin
              </button>
              <button
                onClick={() => setSelectedDeptTwin("procurement")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:cursor-pointer ${
                  selectedDeptTwin === "procurement" ? "bg-blue-600 text-white shadow-md shadow-blue-600/10" : "text-slate-400 hover:text-white"
                }`}
              >
                Procurement MM Twin
              </button>
              <button
                onClick={() => setSelectedDeptTwin("sales")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:cursor-pointer ${
                  selectedDeptTwin === "sales" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-slate-400 hover:text-white"
                }`}
              >
                Sales SD Twin
              </button>
              <button
                onClick={() => setSelectedDeptTwin("hr")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:cursor-pointer ${
                  selectedDeptTwin === "hr" ? "bg-violet-600 text-white shadow-md shadow-violet-600/10" : "text-slate-400 hover:text-white"
                }`}
              >
                Workforce HCM Twin
              </button>
              <button
                onClick={() => setSelectedDeptTwin("production")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all hover:cursor-pointer ${
                  selectedDeptTwin === "production" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" : "text-slate-400 hover:text-white"
                }`}
              >
                Production PP Twin
              </button>
            </div>

            {/* Selected module details card */}
            <div className="bg-[#0c0a22]/40 border border-indigo-950/40 p-8 rounded-2xl">
              
              {/* Header inside */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-indigo-950/30 pb-6 mb-6 gap-4">
                <div>
                  <h2 className="text-2xl font-bold capitalize text-white flex items-center gap-2">
                    {selectedDeptTwin} Operations Twin
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 uppercase font-mono tracking-wider">
                    Core Business Loop Telemetry
                  </p>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="bg-black/30 border border-indigo-950/50 px-4 py-2 rounded-xl text-center">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase font-mono">
                      Calculated Health Score
                    </span>
                    <span className="text-xl font-mono font-bold text-white">
                      {selectedDeptTwin === "finance" && Math.round(simulationResult ? simulationResult.categoryPredictions.finance : metrics.financeScore)}
                      {selectedDeptTwin === "procurement" && Math.round(simulationResult ? simulationResult.categoryPredictions.ops : metrics.opsScore)}
                      {selectedDeptTwin === "sales" && Math.round(simulationResult ? simulationResult.categoryPredictions.customer : metrics.customerScore)}
                      {selectedDeptTwin === "hr" && Math.round(simulationResult ? simulationResult.categoryPredictions.workforce : metrics.workforceScore)}
                      {selectedDeptTwin === "production" && Math.round(simulationResult ? simulationResult.categoryPredictions.production : metrics.productionScore)}
                      %
                    </span>
                  </div>
                </div>
              </div>

              {/* Operational Lifecycle Visualization Grid */}
              <div className="space-y-8">
                
                {/* Visual loop lifecycle diagram */}
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-4 tracking-tight uppercase font-mono">
                    Integrated Workflow Loop Visualization
                  </h3>

                  {/* Flow pipeline */}
                  {selectedDeptTwin === "procurement" && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 rounded-xl border border-blue-900/30 bg-blue-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-blue-500 font-bold">STAGE 1</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Purchase Requisition</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Approved via MM Autopilot</span>
                      </div>
                      <div className="p-4 rounded-xl border border-blue-900/30 bg-blue-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-blue-500 font-bold">STAGE 2</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Purchase Order</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Dispatched to Vendor</span>
                      </div>
                      <div className="p-4 rounded-xl border border-blue-900/30 bg-blue-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-blue-500 font-bold">STAGE 3</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Goods Receipt</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Scanned at Warehouse</span>
                      </div>
                      <div className="p-4 rounded-xl border border-blue-900/30 bg-blue-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-blue-500 font-bold">STAGE 4</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Invoice Verification</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Three-Way Ledger Match</span>
                      </div>
                      <div className="p-4 rounded-xl border border-blue-900/30 bg-blue-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-blue-500 font-bold">STAGE 5</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">FICO Clearance</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Capital Transferred</span>
                      </div>
                    </div>
                  )}

                  {selectedDeptTwin === "finance" && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 rounded-xl border border-[#4f46e5]/30 bg-[#4f46e5]/5 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 1</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Journal Postings</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Real-time ERP Audit entries</span>
                      </div>
                      <div className="p-4 rounded-xl border border-[#4f46e5]/30 bg-[#4f46e5]/5 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 2</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">General Ledger</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Double-entry auto-balance</span>
                      </div>
                      <div className="p-4 rounded-xl border border-[#4f46e5]/30 bg-[#4f46e5]/5 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 3</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Payables Clearing</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Supplier liabilities settled</span>
                      </div>
                      <div className="p-4 rounded-xl border border-[#4f46e5]/30 bg-[#4f46e5]/5 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 4</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Receivables Aging</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Client customer settlements</span>
                      </div>
                      <div className="p-4 rounded-xl border border-[#4f46e5]/30 bg-[#4f46e5]/5 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 5</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Asset Controlling</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Profit centers consolidated</span>
                      </div>
                    </div>
                  )}

                  {selectedDeptTwin === "sales" && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-emerald-500 font-bold">STAGE 1</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Contact Qualified</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Lead pipeline scored</span>
                      </div>
                      <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-emerald-500 font-bold">STAGE 2</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Quotation proposal</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Standard price calculated</span>
                      </div>
                      <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-emerald-500 font-bold">STAGE 3</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Sales Order Match</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Registered in SD ledger</span>
                      </div>
                      <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-emerald-500 font-bold">STAGE 4</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Shipping Delivery</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Dispatched via logistics</span>
                      </div>
                      <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-emerald-500 font-bold">STAGE 5</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Billing Invoice</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Capital registered in FICO</span>
                      </div>
                    </div>
                  )}

                  {selectedDeptTwin === "hr" && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 rounded-xl border border-violet-900/30 bg-violet-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-violet-500 font-bold">STAGE 1</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Talent Recruiting</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Candidates auto-screened</span>
                      </div>
                      <div className="p-4 rounded-xl border border-violet-900/30 bg-violet-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-violet-500 font-bold">STAGE 2</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Employee Onboarding</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Credentials registered</span>
                      </div>
                      <div className="p-4 rounded-xl border border-violet-900/30 bg-violet-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-violet-500 font-bold">STAGE 3</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Payroll & Welfare</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Automatic payroll audits</span>
                      </div>
                      <div className="p-4 rounded-xl border border-violet-900/30 bg-violet-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-violet-500 font-bold">STAGE 4</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Skill Upskilling</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">LMS training track</span>
                      </div>
                      <div className="p-4 rounded-xl border border-violet-900/30 bg-violet-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-violet-500 font-bold">STAGE 5</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Performance Track</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Annual peer review complete</span>
                      </div>
                    </div>
                  )}

                  {selectedDeptTwin === "production" && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 1</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">BOM Planned Order</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Routing sequences checked</span>
                      </div>
                      <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 2</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Production Release</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Capacity allocated</span>
                      </div>
                      <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 3</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Material Requisition</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Raw stocks issued</span>
                      </div>
                      <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 4</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Assembly Executed</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">SMT robot lines active</span>
                      </div>
                      <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/10 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-indigo-500 font-bold">STAGE 5</span>
                        <strong className="text-xs text-white block mt-1.5 font-bold">Quality Inspection</strong>
                        <span className="text-[10px] text-slate-400 mt-0.5">Staged for warehouse</span>
                      </div>
                    </div>
                  )}

                </div>

                {/* KPIs & Active Risks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Performance stats inside */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Calculated Department KPIs
                    </h4>

                    {selectedDeptTwin === "finance" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Current Assets</span>
                          <strong className="text-lg text-white font-mono">₹{raw.cashBalance?.toLocaleString()}</strong>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Operational Margin</span>
                          <strong className="text-lg text-indigo-400 font-mono">31.4%</strong>
                        </div>
                      </div>
                    )}

                    {selectedDeptTwin === "procurement" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Registered Suppliers</span>
                          <strong className="text-lg text-white font-mono">{healthData?.models?.[1]?.metrics?.vendors || 3} Vendors</strong>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Avg Vendor Star</span>
                          <strong className="text-lg text-blue-400 font-mono">{(raw.avgVendorRating || 4.2).toFixed(2)}</strong>
                        </div>
                      </div>
                    )}

                    {selectedDeptTwin === "sales" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Open Leads Qualified</span>
                          <strong className="text-lg text-white font-mono">{raw.dealWinRate ? "8 Contracts" : "0"}</strong>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">SD Win Rate Avg</span>
                          <strong className="text-lg text-emerald-400 font-mono">{raw.dealWinRate || 68}%</strong>
                        </div>
                      </div>
                    )}

                    {selectedDeptTwin === "hr" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Staff Headcount</span>
                          <strong className="text-lg text-white font-mono">{raw.totalStaff} Personnel</strong>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Utilization Percent</span>
                          <strong className="text-lg text-violet-400 font-mono">94.5%</strong>
                        </div>
                      </div>
                    )}

                    {selectedDeptTwin === "production" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">OEE Shopfloor avg</span>
                          <strong className="text-lg text-white font-mono">{(raw.avgWCEfficiency || 88).toFixed(1)}%</strong>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl border border-indigo-950/30">
                          <span className="text-[10px] text-slate-500 block">Low-stock Skus</span>
                          <strong className="text-lg text-red-400 font-mono">{raw.lowStockItems} Items</strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Risks and recommendations forecasts */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Active Red Flags & Warnings
                    </h4>

                    <div className="p-4 rounded-xl border border-amber-950/40 bg-amber-950/15 text-xs flex gap-2.5 items-start">
                      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-amber-200 block font-bold">Standard Risk Alert:</strong>
                        <span className="text-slate-300 block mt-1 leading-relaxed font-semibold">
                          {selectedDeptTwin === "finance" && "Outstanding liabilities from minor freight contracts hold a 2.4-day credit clearance lag."}
                          {selectedDeptTwin === "procurement" && "Silicon suppliers show mild shipping lead variances due to Peak ocean freight rates."}
                          {selectedDeptTwin === "sales" && "Closing timeline on strategic SMB packages lags 5 days compared to standard Platinum cycles."}
                          {selectedDeptTwin === "hr" && "Elevated leaves of absence during peak shift blocks stress manufacturing production pipelines."}
                          {selectedDeptTwin === "production" && "Assembling machine maintenance threshold alert on line QC-04. Requires calibration schedule."}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* TAB 3: ENTERPRISE RISK HEATMAPS */}
        {activeWorkspaceTab === "risks" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Interactive Heatmap Matrix */}
            <div className="lg:col-span-2 bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-indigo-950/30 pb-4 mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider font-sans text-slate-200">
                    Enterprise Risk Map Grid
                  </span>
                  <div className="text-[10px] text-red-400 font-mono">
                    Likelihood vs Impact Factor
                  </div>
                </div>

                {/* Heatmap Layout Grid representation */}
                <div className="grid grid-cols-4 gap-4 text-center">
                  
                  {/* Header Row labels */}
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-left font-bold pt-8">
                    IMPACT →
                  </div>
                  <div className="text-[10px] font-mono text-slate-300 font-bold block bg-blue-950/20 py-2 rounded">
                    LOW
                  </div>
                  <div className="text-[10px] font-mono text-slate-300 font-bold block bg-blue-950/20 py-2 rounded">
                    MEDIUM
                  </div>
                  <div className="text-[10px] font-mono text-slate-300 font-bold block bg-blue-950/25 py-2 rounded">
                    HIGH
                  </div>

                  {/* LIKELIHOOD ROW 1: LOW */}
                  <div className="text-[10px] font-mono text-slate-300 text-left font-semibold flex items-center pr-2">
                    LOW LIKELIHOOD
                  </div>
                  <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-emerald-400 block font-bold font-mono">SECURE</span>
                    <span className="text-[9px] text-slate-500 mt-1 block">Minor office inventory overflow</span>
                  </div>
                  <div className="bg-emerald-950/25 border border-emerald-900/40 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-emerald-400 block font-bold font-mono">STABLE</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Local currency conversion delta</span>
                  </div>
                  <div className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-amber-400 block font-bold font-mono">GUARDED</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Key technician exit succession gap</span>
                  </div>

                  {/* LIKELIHOOD ROW 2: MEDIUM */}
                  <div className="text-[10px] font-mono text-slate-300 text-left font-semibold flex items-center pr-2">
                    MODERATE
                  </div>
                  <div className="bg-emerald-950/35 border border-emerald-900/45 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-emerald-400 block font-bold font-mono">STABLE</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Supplier packaging rate index swing</span>
                  </div>
                  <div className="bg-amber-950/30 border border-amber-900/40 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-amber-400 block font-bold font-mono">ELEVATED</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Warehouses SMT casings low stock</span>
                  </div>
                  <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-red-400 block font-bold font-mono">HIGH RISK</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Plant machine 04 tool calibration lag</span>
                  </div>

                  {/* LIKELIHOOD ROW 3: HIGH */}
                  <div className="text-[10px] font-mono text-slate-300 text-left font-semibold flex items-center pr-2">
                    CRITICAL
                  </div>
                  <div className="bg-amber-950/40 border border-amber-900/50 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-amber-400 block font-bold font-mono">ELEVATED</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">Client late invoices receivables lag</span>
                  </div>
                  <div className="bg-red-950/25 border border-red-900/40 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-red-400 block font-bold font-mono">HIGH RISK</span>
                    <span className="text-[9px] text-slate-400 mt-1 block">High employee absenteeism on Shift A</span>
                  </div>
                  <div className="bg-red-950/40 border border-red-500/30 p-4 rounded-xl text-xs flex flex-col justify-between min-h-[90px]">
                    <span className="text-red-400 block font-bold font-mono">CRITICAL</span>
                    <span className="text-[9px] text-slate-300 mt-1 block">Spot procurement freight rate surges</span>
                  </div>

                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-indigo-950/35 text-xs text-slate-400 leading-relaxed font-semibold flex items-start gap-2 bg-black/10 p-3 rounded-lg">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>Risk heatmaps visualize consolidated indicators calculated dynamically across FICO, procurement portals, and PP assembly line reports.</span>
              </div>
            </div>

            {/* Structured Risk Detail and Mitigations */}
            <div className="bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-indigo-400 mb-4 pb-2 border-b border-indigo-950/35">
                  Mitigation Response Checklist
                </h3>

                <div className="space-y-4">
                  <div className="p-3 bg-red-950/10 border border-red-900/30 rounded-xl">
                    <span className="text-[9px] font-mono text-red-500 font-bold block uppercase">
                      CRITICAL RISK 01: Procurement freight
                    </span>
                    <strong className="text-xs text-white block mt-1 font-bold">SMT Container Freight spikes</strong>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Target: Re-route purchases to alternative vendors to decrease freight dependency.
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mitigation active: Spot prices locked</span>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-950/10 border border-amber-900/30 rounded-xl">
                    <span className="text-[9px] font-mono text-amber-500 font-bold block uppercase">
                      HIGH RISK 02: Plant equipment
                    </span>
                    <strong className="text-xs text-white block mt-1 font-bold">Line 4 Assembly fatigue</strong>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Target: Schedule automated calibration shutdowns during weekends.
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-indigo-400">
                      <Activity className="w-3.5 h-3.5 animate-pulse" />
                      <span>Scheduled: Sat 02:00 AM</span>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-950/10 border border-emerald-900/30 rounded-xl">
                    <span className="text-[9px] font-mono text-emerald-500 font-bold block uppercase">
                      MODERATE RISK 03: Cash assets
                    </span>
                    <strong className="text-xs text-white block mt-1 font-bold">Accounts Receivable aging</strong>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Target: Automatic email warnings triggered on late customer invoices.
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Automated triggers running</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-indigo-950/20 rounded-xl border border-indigo-900/30 text-xs mt-6">
                <span className="text-[10px] font-bold text-indigo-400 block tracking-widest font-mono">
                  TWIN SYSTEM STATE
                </span>
                <p className="text-slate-300 mt-1 font-semibold leading-relaxed">
                  Automatic AI monitoring runs every 30 mins to identify emerging anomalies.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: PREDICTIVE IMPACT SIMULATION ENGINE & AI ANALYST */}
        {activeWorkspaceTab === "simulation" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Simulation Controls Slider Panel */}
            <div className="bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-indigo-950/30 pb-4 mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider font-sans text-slate-200">
                    Predictive Recalculation Controls
                  </span>
                  <button
                    onClick={resetSimulation}
                    className="text-[10px] font-mono text-indigo-400 hover:text-white"
                  >
                    Reset Defaults
                  </button>
                </div>

                {/* SLIDER 1 */}
                <div className="space-y-1 mb-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-semibold flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-indigo-400" />
                      Budget Alteration
                    </span>
                    <span className="font-mono font-bold text-indigo-400">+{simParams.budgetIncrease}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={simParams.budgetIncrease}
                    onChange={(e) => setSimParams({ ...simParams, budgetIncrease: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg"
                  />
                  <p className="text-[9px] text-slate-500 font-mono">Lifts workforce upskilling but burns cash surplus.</p>
                </div>

                {/* SLIDER 2 */}
                <div className="space-y-1 mb-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-semibold flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      Workforce Expansion
                    </span>
                    <span className="font-mono font-bold text-indigo-400">+{simParams.workforceExpansion} hires</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={simParams.workforceExpansion}
                    onChange={(e) => setSimParams({ ...simParams, workforceExpansion: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg"
                  />
                  <p className="text-[9px] text-slate-500 font-mono">Eases assembling backlog (+${(simParams.workforceExpansion * 6200).toLocaleString()}/mo wage cost).</p>
                </div>

                {/* SLIDER 3 */}
                <div className="space-y-1 mb-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-semibold flex items-center gap-1">
                      <Workflow className="w-3.5 h-3.5 text-indigo-400" />
                      Production target growth
                    </span>
                    <span className="font-mono font-bold text-indigo-400">+{simParams.productionGrowth}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={simParams.productionGrowth}
                    onChange={(e) => setSimParams({ ...simParams, productionGrowth: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg"
                  />
                  <p className="text-[9px] text-slate-500 font-mono">Increases finished units but demands raw warehouse material.</p>
                </div>

                {/* SLIDER 4 */}
                <div className="space-y-1 mb-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-semibold flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-indigo-400" />
                      Supplier Discount factors
                    </span>
                    <span className="font-mono font-bold text-indigo-400">+{simParams.vendorChanges}% terms</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={simParams.vendorChanges}
                    onChange={(e) => setSimParams({ ...simParams, vendorChanges: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg"
                  />
                  <p className="text-[9px] text-slate-500 font-mono">Lowers spot freight rates and raw supply expenses.</p>
                </div>

                {/* SLIDER 5 */}
                <div className="space-y-1 mb-6">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-semibold flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                      Expected top-line revenue booster
                    </span>
                    <span className="font-mono font-bold text-indigo-400">+{simParams.revenueGrowth}% sales</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={simParams.revenueGrowth}
                    onChange={(e) => setSimParams({ ...simParams, revenueGrowth: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg"
                  />
                  <p className="text-[9px] text-slate-500 font-mono">Expands active deals values in Sales CRM ledger.</p>
                </div>

                <button
                  onClick={runSimulation}
                  disabled={simulating}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-bold font-sans rounded-xl text-center shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 hover:cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${simulating ? "animate-spin" : ""}`} />
                  <span>{simulating ? "Recalculating Matrix..." : "Calculate Predictive Impact"}</span>
                </button>
              </div>

              <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl text-[11px] leading-relaxed mt-6 text-slate-400 font-semibold">
                Predictive analytics utilize linear algebraic coefficients to reflect dynamic cash, labor fatigue, stock buffers, and capacity ratios before deployment.
              </div>
            </div>

            {/* Recalculation Simulation Results and Forecast Indicators */}
            <div className="lg:col-span-2 space-y-8">
              
              {simulationResult ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Health Prediction stats */}
                  <div className="bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-indigo-400 border-b border-indigo-950/35 pb-2 mb-4">
                      Simulated Health Impact
                    </h3>

                    <div className="space-y-4">
                      
                      {/* Overall comparison */}
                      <div className="bg-black/30 p-4 rounded-xl border border-indigo-950/30 text-center relative overflow-hidden">
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                          Predicted Overall Score Change
                        </div>
                        <div className="flex items-center justify-center gap-4 mt-2">
                          <span className="text-2xl text-slate-500 font-mono font-bold leading-none">{simulationResult.baselineScore}</span>
                          <span className="text-indigo-400 font-extrabold text-lg">→</span>
                          <span className={`text-5xl font-mono font-extrabold leading-none ${simulationResult.predictedScore >= simulationResult.baselineScore ? "text-emerald-400" : "text-amber-400"}`}>
                            {simulationResult.predictedScore}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold block mt-2">
                          {simulationResult.predictedScore >= simulationResult.baselineScore 
                            ? "🚀 Recalculation yields standard efficiency gain." 
                            : "⚠️ Warning: Resource strain outpaces output potential."
                          }
                        </span>
                      </div>

                      {/* Category indicators bar metrics */}
                      <div className="space-y-3">
                        <span className="text-[10px] text-slate-500 tracking-wider font-semibold uppercase font-mono">
                          Sub-Module Health Shifts
                        </span>

                        {/* FICO Finance */}
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold mb-1">
                            <span className="text-slate-400">Finance FICO Health</span>
                            <span className="font-mono font-bold text-white">
                              {simulationResult.categoryBaselines.finance} → {simulationResult.categoryPredictions.finance}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${simulationResult.categoryPredictions.finance}%` }} />
                          </div>
                        </div>

                        {/* Inventory / procurement */}
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold mb-1">
                            <span className="text-slate-400">Supply Chain (MM) Health</span>
                            <span className="font-mono font-bold text-white">
                              {simulationResult.categoryBaselines.ops} → {simulationResult.categoryPredictions.ops}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${simulationResult.categoryPredictions.ops}%` }} />
                          </div>
                        </div>

                        {/* HR HCM */}
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold mb-1">
                            <span className="text-slate-400">Workforce (HCM) Health</span>
                            <span className="font-mono font-bold text-white">
                              {simulationResult.categoryBaselines.workforce} → {simulationResult.categoryPredictions.workforce}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-violet-500 h-full rounded-full transition-all duration-300" style={{ width: `${simulationResult.categoryPredictions.workforce}%` }} />
                          </div>
                        </div>

                        {/* PP Production */}
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold mb-1">
                            <span className="text-slate-400">Production (PP) Health</span>
                            <span className="font-mono font-bold text-white">
                              {simulationResult.categoryBaselines.production} → {simulationResult.categoryPredictions.production}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${simulationResult.categoryPredictions.production}%` }} />
                          </div>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* Bottlenecks and Opportunities outputted check */}
                  <div className="bg-[#0c0a22]/40 border border-indigo-950/45 p-6 rounded-2xl flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-indigo-400 border-b border-indigo-950/35 pb-2 mb-4">
                        Key Forecast Indicators
                      </h3>

                      {/* Cashflow metrics simulated */}
                      <div className="p-3 bg-black/20 border border-indigo-950/30 rounded-xl mb-4 text-xs">
                        <span className="text-[10px] text-slate-500 font-bold font-mono">MONTHLY REVENUE NET SURPLUS</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-slate-400 font-semibold font-mono">₹{simulationResult.financialForecasts.baselineSurplus?.toLocaleString()}</span>
                          <span className="text-slate-600">→</span>
                          <span className={`font-mono font-bold text-lg ${simulationResult.financialForecasts.simulatedSurplus >= simulationResult.financialForecasts.baselineSurplus ? "text-emerald-400" : "text-amber-400"}`}>
                            ₹{simulationResult.financialForecasts.simulatedSurplus?.toLocaleString()}/mo
                          </span>
                        </div>
                      </div>

                      {/* Bottlenecks lists */}
                      <div className="space-y-3.5 text-xs">
                        {simulationResult.bottlenecks?.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-red-400 font-bold font-mono uppercase block">⚠️ Predicted Bottlenecks</span>
                            {simulationResult.bottlenecks.map((item: string, idx: number) => (
                              <div key={idx} className="flex gap-1.5 text-slate-300 font-semibold">
                                <span className="text-red-500">•</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Opportunities lists */}
                        {simulationResult.opportunities?.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-emerald-400 font-bold font-mono uppercase block">🚀 Predicted Opportunities</span>
                            {simulationResult.opportunities.map((item: string, idx: number) => (
                              <div key={idx} className="flex gap-1.5 text-slate-300 font-semibold">
                                <span className="text-emerald-500">•</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {simulationResult.bottlenecks?.length === 0 && simulationResult.opportunities?.length === 0 && (
                          <div className="text-slate-500 italic py-6 text-center">
                            Standard performance equilibrium. No major risks or optimizations detected.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* AI analysis advisor activation button */}
                    <button
                      onClick={runAiAnalysis}
                      disabled={analyzing}
                      className="w-full mt-4 py-2 bg-indigo-950/50 hover:bg-indigo-950 border border-indigo-500/30 hover:border-indigo-500 text-indigo-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:cursor-pointer p-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>{analyzing ? "AI Advisor thinking..." : "Consult AI Board Analyst"}</span>
                    </button>
                  </div>

                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-24 bg-[#0c0a22]/30 border border-dashed border-indigo-950/60 rounded-2xl text-slate-500 text-center p-8">
                  <Play className="w-12 h-12 mb-3 stroke-1 text-slate-600" />
                  <h4 className="text-sm font-bold text-slate-300 font-sans">
                    Recalculation Matrix Idle
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm font-semibold">
                    Input custom parameters on the left slider panel and hit &quot;Calculate&quot; to predict financial surplus and bottlenecks.
                  </p>
                </div>
              )}

              {/* Streaming AI analysis rendering panel */}
              {aiAnalysis && (
                <div className="bg-black/40 border border-indigo-950/55 p-6 rounded-2xl font-mono text-xs text-slate-300 leading-relaxed space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-950/40 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <span className="font-sans font-bold text-white uppercase tracking-wider text-xs">
                        Advisory Analysis Report
                      </span>
                    </div>
                    <span className="font-mono text-[9px] text-slate-500">
                      Model: gemini-3.5-flash
                    </span>
                  </div>

                  {/* markdown elements mapped */}
                  <div className="space-y-4 font-sans text-xs text-slate-300 leading-relaxed font-semibold">
                    <div className="whitespace-pre-line prose prose-invert font-mono">
                      {aiAnalysis}
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

      </main>

    </div>
  );
}
