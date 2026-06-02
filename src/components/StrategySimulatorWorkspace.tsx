/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, UserRole } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  TrendingUp,
  Coins,
  Users2,
  Settings,
  Play,
  CheckCircle,
  AlertTriangle,
  Plus,
  Activity,
  FileText,
  Award,
  ArrowRight,
  ShieldAlert,
  Sliders,
  Share2,
  Download,
  Database,
  Layers,
  Building2,
  Package,
  Workflow,
  HelpCircle,
  Trash2,
  RefreshCw,
  Clock,
  Gauge
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from "recharts";

interface StrategySimulatorWorkspaceProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, msg: string, type: "info" | "success" | "warning" | "error") => void;
}

interface Scenario {
  id: string;
  name: string;
  category: "FINANCE" | "WORKFORCE" | "PROCUREMENT" | "SALES" | "PRODUCTION";
  description: string;
  parameters: Record<string, any>;
  createdBy: string;
  createdAt: string;
}

interface SimulationRecord {
  id: string;
  scenarioName: string;
  category: string;
  createdAt: string;
  revenueImpact: number;
  costImpact: number;
  profitImpact: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  opportunityScore: number;
  affectedDepts: string[];
  baseline: { revenue: number; cost: number; profit: number };
  projections: {
    bestCase: { revenue: number; cost: number; profit: number; commentary: string };
    worstCase: { revenue: number; cost: number; profit: number; commentary: string };
    mostLikely: { revenue: number; cost: number; profit: number; commentary: string };
  };
  cSuiteAdvisor: {
    ceo: string;
    cfo: string;
    coo: string;
  };
}

interface ApprovedStrategy {
  id: string;
  scenarioName: string;
  approvedBy: string;
  role: string;
  date: string;
  financialImpact: string;
  riskLevel: string;
  opportunityScore: number;
  implementationStatus: string;
}

interface AnalyticsSummary {
  successRate: number;
  simulationAccuracy: number;
  totalSimulations: number;
  totalStrategiesApproved: number;
  historicalOutcomes: Array<{
    id: string;
    period: string;
    goal: string;
    expectedROI: string;
    actualROI: string;
    accuracy: string;
    status: string;
  }>;
}

export default function StrategySimulatorWorkspace({
  user,
  onPostActivity,
  onAddNotification
}: StrategySimulatorWorkspaceProps) {
  // Navigation tabs inside simulator
  const [activeSubTab, setActiveSubTab] = useState<"simulator" | "history" | "analytics">("simulator");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<"ALL" | "FINANCE" | "WORKFORCE" | "PROCUREMENT" | "SALES" | "PRODUCTION">("ALL");

  // Dynamic lists from DB
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [approvedStrategies, setApprovedStrategies] = useState<ApprovedStrategy[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  // Active planning states
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [activeSimulation, setActiveSimulation] = useState<SimulationRecord | null>(null);
  const [simulating, setSimulating] = useState(false);

  // Slider State (dynamic controls)
  const [salaryRaisePct, setSalaryRaisePct] = useState(5);
  const [operationalCostReduction, setOperationalCostReduction] = useState(10);
  const [marketingIncrease, setMarketingIncrease] = useState(75000);
  const [newOfficeCost, setNewOfficeCost] = useState(150000);
  const [headcountToHire, setHeadcountToHire] = useState(15);
  const [changeVendor, setChangeVendor] = useState(false);
  const [inventorySafetyMultiplier, setInventorySafetyMultiplier] = useState(1.5);
  const [priceChangePct, setPriceChangePct] = useState(8);
  const [automationCapEx, setAutomationCapEx] = useState(120000);

  // Scenario Builder state values
  const [showBuilder, setShowBuilder] = useState(false);
  const [newScenarioName, setNewScenarioName] = useState("");
  const [newScenarioCategory, setNewScenarioCategory] = useState<"FINANCE" | "WORKFORCE" | "PROCUREMENT" | "SALES" | "PRODUCTION">("FINANCE");
  const [newScenarioDesc, setNewScenarioDesc] = useState("");

  // Load baseline scenarios and historical logs
  useEffect(() => {
    fetchScenarios();
    fetchApprovedStrategies();
    fetchAnalytics();
  }, []);

  const fetchScenarios = async () => {
    try {
      const res = await fetch("/api/scenarios");
      if (res.ok) {
        const data = await res.json();
        setScenarios(data);
      }
    } catch (e) {
      console.error("Failed to fetch scenarios", e);
    }
  };

  const fetchApprovedStrategies = async () => {
    try {
      const res = await fetch("/api/strategies/approved");
      if (res.ok) {
        const data = await res.json();
        setApprovedStrategies(data);
      }
    } catch (e) {
      console.error("Failed to fetch approved strategies", e);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/scenarios/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error("Failed to fetch analytics", e);
    }
  };

  // Pre-populate sliders when scenario is chosen
  const handleSelectScenario = (scen: Scenario) => {
    setSelectedScenario(scen);
    setActiveSimulation(null); // Clear previous runs container

    // Load custom parameters
    const params = scen.parameters || {};
    if (params.salaryRaisePct !== undefined) setSalaryRaisePct(params.salaryRaisePct);
    if (params.operationalCostReduction !== undefined) setOperationalCostReduction(params.operationalCostReduction);
    if (params.marketingIncrease !== undefined) setMarketingIncrease(params.marketingIncrease);
    if (params.newOfficeCost !== undefined) setNewOfficeCost(params.newOfficeCost);
    if (params.headcountToHire !== undefined) setHeadcountToHire(params.headcountToHire);
    if (params.changeVendor !== undefined) setChangeVendor(params.changeVendor);
    if (params.inventorySafetyMultiplier !== undefined) setInventorySafetyMultiplier(params.inventorySafetyMultiplier);
    if (params.priceChangePct !== undefined) setPriceChangePct(params.priceChangePct);
    if (params.automationCapEx !== undefined) setAutomationCapEx(params.automationCapEx);

    onAddNotification("Scenario Loaded", `Strategic scenario "${scen.name}" loaded into control workspace.`, "info");
  };

  // Triggers simulator models on active sliders
  const handleRunSimulation = async () => {
    if (!selectedScenario) {
      onAddNotification("No Scenario Selected", "Please load or select a baseline scenario first.", "warning");
      return;
    }

    setSimulating(true);
    try {
      // Package active parameters depending on selected scenario's category
      const activeParams: Record<string, any> = {};
      const cat = selectedScenario.category;
      
      if (cat === "FINANCE") {
        activeParams.salaryRaisePct = salaryRaisePct;
        activeParams.operationalCostReduction = operationalCostReduction;
        activeParams.marketingIncrease = marketingIncrease;
        activeParams.newOfficeCost = newOfficeCost;
      } else if (cat === "WORKFORCE") {
        activeParams.headcountToHire = headcountToHire;
        activeParams.salaryRaisePct = salaryRaisePct;
      } else if (cat === "PROCUREMENT") {
        activeParams.changeVendor = changeVendor;
        activeParams.inventorySafetyMultiplier = inventorySafetyMultiplier;
      } else if (cat === "SALES") {
        activeParams.priceChangePct = priceChangePct;
        activeParams.marketingIncrease = marketingIncrease;
      } else if (cat === "PRODUCTION") {
        activeParams.automationCapEx = automationCapEx;
      }

      const res = await fetch("/api/scenarios/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedScenario.name,
          category: selectedScenario.category,
          description: selectedScenario.description,
          parameters: activeParams
        })
      });

      if (res.ok) {
        const runRecord: SimulationRecord = await res.json();
        setActiveSimulation(runRecord);
        onPostActivity("Execute Strategy Simulation", `Completed strategic scenario projection for: ${selectedScenario.name}`);
        onAddNotification("Simulation complete", `AI forecast models calibrated for: ${selectedScenario.name}`, "success");
        fetchAnalytics(); // Update count stats
      } else {
        onAddNotification("Calibrator failure", "Mathematical simulation models returned code 500.", "error");
      }
    } catch (e) {
      console.error("Simulation run failure", e);
      onAddNotification("Connection error", "Failed to contact strategic AI forecasting agents.", "error");
    } finally {
      setSimulating(false);
    }
  };

  // Creates and saves a new strategic scenario to list
  const handleCreateScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName || !newScenarioDesc) {
      onAddNotification("Form Incomplete", "Please supply a valid Name and description.", "warning");
      return;
    }

    try {
      // Set baseline values inside
      const defaultParams: Record<string, any> = {};
      if (newScenarioCategory === "FINANCE") {
        defaultParams.salaryRaisePct = 5;
        defaultParams.operationalCostReduction = 10;
        defaultParams.marketingIncrease = 50000;
      } else if (newScenarioCategory === "WORKFORCE") {
        defaultParams.headcountToHire = 15;
      } else if (newScenarioCategory === "PROCUREMENT") {
        defaultParams.changeVendor = false;
        defaultParams.inventorySafetyMultiplier = 1.2;
      } else if (newScenarioCategory === "SALES") {
        defaultParams.priceChangePct = 5;
        defaultParams.marketingIncrease = 80000;
      } else if (newScenarioCategory === "PRODUCTION") {
        defaultParams.automationCapEx = 100000;
      }

      const res = await fetch("/api/scenarios/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newScenarioName,
          category: newScenarioCategory,
          description: newScenarioDesc,
          parameters: defaultParams,
          createdBy: user.name
        })
      });

      if (res.ok) {
        const savedScen: Scenario = await res.json();
        setScenarios(prev => [savedScen, ...prev]);
        setShowBuilder(false);
        setNewScenarioName("");
        setNewScenarioDesc("");
        
        onPostActivity("Formulate Business Scenario", `Registered strategic planning matrix: ${savedScen.name}`);
        onAddNotification("Scenario Registered", `Successfully registered custom corporate scenario matrix.`, "success");
        
        // Auto-select the newly created scenario!
        handleSelectScenario(savedScen);
      }
    } catch (e) {
      console.error("Failed to establish custom scenario block", e);
    }
  };

  // Authorizes and signs-off the simulated strategy permanently
  const handleApproveStrategy = async () => {
    if (!activeSimulation) return;

    try {
      const netProfitStr = activeSimulation.profitImpact >= 0 
        ? `+₹${Math.abs(Math.round(activeSimulation.profitImpact)).toLocaleString()} profit gain` 
        : `-₹${Math.abs(Math.round(activeSimulation.profitImpact)).toLocaleString()} margin depletion`;

      const res = await fetch("/api/strategies/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioName: activeSimulation.scenarioName,
          approvedBy: user.name,
          role: user.role,
          financialImpact: netProfitStr,
          riskLevel: activeSimulation.riskLevel,
          opportunityScore: activeSimulation.opportunityScore
        })
      });

      if (res.ok) {
        onAddNotification("Signature Executed", "Registered active strategic sign-off from Executive Board.", "success");
        onPostActivity("Approve Business Strategy", `Signed-off scenario authorization: ${activeSimulation.scenarioName}`);
        fetchApprovedStrategies();
        fetchAnalytics(); // Update stats
      }
    } catch (e) {
      console.error("Strategy approve authorization failure", e);
    }
  };

  // Exports currently displayed scenario outputs as a downloadable text JSON
  const handleExportStrategy = () => {
    if (!activeSimulation) return;
    const jsonStr = JSON.stringify(activeSimulation, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus_one_strategy_audit_${activeSimulation.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onAddNotification("Export Triggered", "Strategy simulator output exported as a JSON audit schema.", "success");
  };

  // Helper arrays for maps
  const filteredScenarios = scenarios.filter(
    s => activeCategoryFilter === "ALL" || s.category === activeCategoryFilter
  );

  // Colors for Category headers
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case "FINANCE": return { text: "text-emerald-400 bg-emerald-950/40 border-emerald-900/40", glow: "from-emerald-500 to-teal-600" };
      case "WORKFORCE": return { text: "text-amber-400 bg-amber-950/40 border-amber-900/40", glow: "from-amber-500 to-orange-600" };
      case "PROCUREMENT": return { text: "text-cyan-400 bg-cyan-950/40 border-cyan-900/40", glow: "from-cyan-500 to-blue-600" };
      case "SALES": return { text: "text-indigo-400 bg-indigo-950/40 border-indigo-900/40", glow: "from-indigo-500 to-purple-600" };
      case "PRODUCTION": return { text: "text-fuchsia-400 bg-fuchsia-950/40 border-fuchsia-900/40", glow: "from-fuchsia-500 to-pink-600" };
      default: return { text: "text-slate-400 bg-slate-950/40 border-slate-900/40", glow: "from-slate-500 to-zinc-600" };
    }
  };

  // Prepare chart comparative data
  const getComparisonChartData = () => {
    if (!activeSimulation) return [];
    return [
      {
        name: "Financial Revenue",
        Baseline: Math.round(activeSimulation.baseline.revenue),
        "Simulated Projection": Math.round(activeSimulation.projections.mostLikely.revenue)
      },
      {
        name: "Allocated Expenses",
        Baseline: Math.round(activeSimulation.baseline.cost),
        "Simulated Projection": Math.round(activeSimulation.projections.mostLikely.cost)
      },
      {
        name: "Net Operating Profit",
        Baseline: Math.round(activeSimulation.baseline.profit),
        "Simulated Projection": Math.round(activeSimulation.projections.mostLikely.profit)
      }
    ];
  };

  return (
    <div id="strategy-simulator-root" className="flex-1 bg-[#040409] text-slate-100 flex flex-col h-full overflow-hidden font-sans">
      {/* Upper Action Banner - Nexus Fiori Styling Header */}
      <div className="bg-[#070613]/80 border-b border-indigo-950/40 px-8 py-5 flex items-center justify-between shrink-0 backdrop-blur">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-950/60 border border-indigo-800/40 rounded">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">SAP HANA Strategic Strategy Simulator</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Apply predictive algorithms, quantitative simulation parameters, and C-Suite AI perspectives to forecast risk vectors.
          </p>
        </div>

        {/* Outer Tabs switcher */}
        <div className="flex items-center gap-2 bg-indigo-950/30 p-1.5 rounded-lg border border-indigo-950/40">
          <button
            id="subtab-simulator"
            onClick={() => setActiveSubTab("simulator")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition ${
              activeSubTab === "simulator"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Planning Workspace
          </button>
          <button
            id="subtab-history"
            onClick={() => setActiveSubTab("history")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition ${
              activeSubTab === "history"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Decision Registry
          </button>
          <button
            id="subtab-analytics"
            onClick={() => setActiveSubTab("analytics")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition ${
              activeSubTab === "analytics"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Tactical Analytics
          </button>
        </div>
      </div>

      {/* Main Core Viewport Layout */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        
        {/* Core Executive KPI Row */}
        <div className="grid grid-cols-4 gap-6 shrink-0">
          <div className="bg-[#070613] p-5 rounded-xl border border-indigo-950/40 flex items-center gap-4 hover:border-indigo-800/20 transition">
            <div className="w-12 h-12 bg-indigo-950/40 border border-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Corporate Scenarios</p>
              <h2 className="text-2xl font-black mt-1 text-white">{scenarios.length}</h2>
              <p className="text-[10px] text-slate-400 mt-1">Pre-seeded & User created</p>
            </div>
          </div>
          
          <div className="bg-[#070613] p-5 rounded-xl border border-indigo-950/40 flex items-center gap-4 hover:border-indigo-800/20 transition">
            <div className="w-12 h-12 bg-emerald-950/40 border border-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Simulations Logged</p>
              <h2 className="text-2xl font-black mt-1 text-white">{analytics?.totalSimulations || 14}</h2>
              <p className="text-[10px] text-emerald-400 mt-1">Dynamic ratio calibrations</p>
            </div>
          </div>

          <div className="bg-[#070613] p-5 rounded-xl border border-indigo-950/40 flex items-center gap-4 hover:border-indigo-800/20 transition">
            <div className="w-12 h-12 bg-cyan-950/40 border border-cyan-900/30 rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Active Board Approvals</p>
              <h2 className="text-2xl font-black mt-1 text-white">{approvedStrategies.length}</h2>
              <p className="text-[10px] text-cyan-400 mt-1">Authorized execution runs</p>
            </div>
          </div>

          <div className="bg-[#070613] p-5 rounded-xl border border-indigo-950/40 flex items-center gap-4 hover:border-indigo-800/20 transition">
            <div className="w-12 h-12 bg-amber-950/40 border border-amber-900/30 rounded-xl flex items-center justify-center text-amber-400 shrink-0">
              <Gauge className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Model Forecast Accuracy</p>
              <h2 className="text-2xl font-black mt-1 text-white">{analytics?.simulationAccuracy || 96.8}%</h2>
              <p className="text-[10px] text-amber-500 mt-1">Success coefficient {analytics?.successRate}%</p>
            </div>
          </div>
        </div>

        {/* SUBTAB 1 - PLANNING WORKSPACE */}
        <AnimatePresence mode="wait">
          {activeSubTab === "simulator" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
              id="main-simulator-workspace"
            >
              {/* Category buttons filters */}
              <div className="flex items-center gap-2 shrink-0 border-b border-indigo-950/20 pb-4">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mr-2">Category Focus:</span>
                {(["ALL", "FINANCE", "WORKFORCE", "PROCUREMENT", "SALES", "PRODUCTION"] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategoryFilter(cat)}
                    className={`px-3 py-1 text-xs border rounded transition font-bold uppercase tracking-wide cursor-pointer ${
                      activeCategoryFilter === cat
                        ? "bg-indigo-950/60 border-indigo-700 font-extrabold text-indigo-300"
                        : "border-indigo-950 text-slate-400 hover:text-slate-100 hover:border-indigo-900/60"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Two Column planning console */}
              <div className="grid grid-cols-12 gap-8 items-start">
                
                {/* Left Column - Active Parameters Workspace card */}
                <div className="col-span-12 lg:col-span-7 bg-[#070613]/40 border border-indigo-950/40 rounded-2xl p-6 backdrop-blur">
                  <div className="flex items-center justify-between border-b border-indigo-950/40 pb-4 mb-6">
                    <div className="flex items-center gap-2.5">
                      <Sliders className="w-4.5 h-4.5 text-indigo-400" />
                      <h2 className="text-sm font-bold text-slate-100 font-sans uppercase tracking-widest">Projection Control Board</h2>
                    </div>
                    {selectedScenario && (
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded border ${getCategoryTheme(selectedScenario.category).text}`}>
                        {selectedScenario.category}
                      </span>
                    )}
                  </div>

                  {!selectedScenario ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-indigo-950/20 border border-indigo-900/20 flex items-center justify-center text-indigo-400">
                        <Sliders className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="max-w-sm">
                        <h4 className="text-sm font-bold text-slate-200">No Scenario Loaded</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          Please load a workspace template scenario from the registry registry on the right, or register a custom plan.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="bg-indigo-950/10 border border-indigo-950/40 p-4 rounded-xl">
                        <h3 className="text-sm font-bold text-white">{selectedScenario.name}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{selectedScenario.description}</p>
                      </div>

                      {/* PARAMETERS DYNAMIC CONTROLS */}
                      <div className="space-y-5">
                        {selectedScenario.category === "FINANCE" && (
                          <>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Core Worker Compensation Adjustment</span>
                                <span className="text-indigo-400 font-bold font-mono">+{salaryRaisePct}%</span>
                              </div>
                              <input
                                type="range" min="0" max="30" step="1"
                                value={salaryRaisePct}
                                onChange={(e) => setSalaryRaisePct(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                              <p className="text-[10px] text-slate-500">Increases average staff retention coefficient in HCM registry ledger.</p>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Operating Overhead Minimization Scale</span>
                                <span className="text-indigo-400 font-bold font-mono">-{operationalCostReduction}%</span>
                              </div>
                              <input
                                type="range" min="0" max="25" step="1"
                                value={operationalCostReduction}
                                onChange={(e) => setOperationalCostReduction(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                              <p className="text-[10px] text-slate-500">Reduces discretionary expenditure buffer inside Logistics MM divisions.</p>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Marketing Allocation Boost</span>
                                <span className="text-indigo-400 font-bold font-mono">₹{marketingIncrease.toLocaleString()}</span>
                              </div>
                              <input
                                type="range" min="0" max="250000" step="5000"
                                value={marketingIncrease}
                                onChange={(e) => setMarketingIncrease(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Capital CapEx Office Launch</span>
                                <span className="text-indigo-400 font-bold font-mono">₹{newOfficeCost.toLocaleString()}</span>
                              </div>
                              <input
                                type="range" min="0" max="500000" step="10000"
                                value={newOfficeCost}
                                onChange={(e) => setNewOfficeCost(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>
                          </>
                        )}

                        {selectedScenario.category === "WORKFORCE" && (
                          <>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Additional Operational Headcount</span>
                                <span className="text-indigo-400 font-bold font-mono">+{headcountToHire} new staff</span>
                              </div>
                              <input
                                type="range" min="0" max="80" step="5"
                                value={headcountToHire}
                                onChange={(e) => setHeadcountToHire(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                              <p className="text-[10px] text-slate-500">Solves technical assembly backlog inside PP shift schedules.</p>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Broad Salary Adjustments Scale</span>
                                <span className="text-indigo-400 font-bold font-mono">+{salaryRaisePct}%</span>
                              </div>
                              <input
                                type="range" min="0" max="20" step="1"
                                value={salaryRaisePct}
                                onChange={(e) => setSalaryRaisePct(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>
                          </>
                        )}

                        {selectedScenario.category === "PROCUREMENT" && (
                          <>
                            <div className="space-y-4 pt-1">
                              <div className="flex items-center justify-between bg-indigo-950/15 border border-indigo-950/30 p-3.5 rounded-lg">
                                <div className="space-y-0.5">
                                  <span className="text-xs text-white font-semibold block">Onboard Southeast Asia Supplier</span>
                                  <span className="text-[10px] text-slate-500 block">Switches single-source microchip procurement to multi-vendor network.</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setChangeVendor(prev => !prev)}
                                  className={`px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest rounded border transition cursor-pointer ${
                                    changeVendor 
                                      ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/60" 
                                      : "bg-indigo-950/20 text-slate-400 border-indigo-950"
                                  }`}
                                >
                                  {changeVendor ? "Onboarded" : "Standby"}
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Safety Stock Buffer Multiplier</span>
                                <span className="text-indigo-400 font-bold font-mono">{inventorySafetyMultiplier}x</span>
                              </div>
                              <input
                                type="range" min="1.0" max="3.0" step="0.1"
                                value={inventorySafetyMultiplier}
                                onChange={(e) => setInventorySafetyMultiplier(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                              <p className="text-[10px] text-slate-500">Increases regional warehouse inventory reserves to hedge delivery disruptions.</p>
                            </div>
                          </>
                        )}

                        {selectedScenario.category === "SALES" && (
                          <>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Product Retail Pricing Adjustment</span>
                                <span className="text-indigo-400 font-bold font-mono">{priceChangePct > 0 ? `+${priceChangePct}` : priceChangePct}%</span>
                              </div>
                              <input
                                type="range" min="-15" max="30" step="1"
                                value={priceChangePct}
                                onChange={(e) => setPriceChangePct(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Sales Marketing Campaign Cost</span>
                                <span className="text-indigo-400 font-bold font-mono">₹{marketingIncrease.toLocaleString()}</span>
                              </div>
                              <input
                                type="range" min="10000" max="250000" step="10000"
                                value={marketingIncrease}
                                onChange={(e) => setMarketingIncrease(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>
                          </>
                        )}

                        {selectedScenario.category === "PRODUCTION" && (
                          <>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-300 font-semibold">Robotic Assembly Line CapEx</span>
                                <span className="text-indigo-400 font-bold font-mono">₹{automationCapEx.toLocaleString()}</span>
                              </div>
                              <input
                                type="range" min="10000" max="300000" step="10000"
                                value={automationCapEx}
                                onChange={(e) => setAutomationCapEx(Number(e.target.value))}
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      {/* Trigger Execution Button */}
                      <button
                        id="btn-trigger-simulation"
                        onClick={handleRunSimulation}
                        disabled={simulating}
                        className="w-full bg-[#3d3aff] h-10 flex items-center justify-center gap-2 hover:bg-[#201ce3] text-white rounded-lg text-xs font-black uppercase tracking-widest transition shadow-md shadow-indigo-600/10 cursor-pointer' disabled:opacity-50"
                      >
                        {simulating ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Calibrating Predictive Ratios...
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-white" />
                            Launch Strategic Simulation Run
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Column - Registered Scenarios & Creation center */}
                <div className="col-span-12 lg:col-span-5 space-y-6">
                  
                  {/* Scenario listing container */}
                  <div className="bg-[#070613]/40 border border-indigo-950/40 rounded-2xl p-6 backdrop-blur">
                    <div className="flex items-center justify-between border-b border-indigo-950/40 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-indigo-400" />
                        <h2 className="text-xs font-bold text-slate-300 font-sans uppercase tracking-widest">Scenario templates</h2>
                      </div>
                      
                      <button
                        id="btn-register-scen"
                        onClick={() => setShowBuilder(!showBuilder)}
                        className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New Preset
                      </button>
                    </div>

                    {/* Custom builder sliding drawer/panel */}
                    {showBuilder && (
                      <motion.form
                        onSubmit={handleCreateScenario}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        className="bg-indigo-950/15 border border-indigo-950/40 p-4 rounded-xl space-y-3.5 mb-5 overflow-hidden"
                      >
                        <h4 className="text-xs font-black text-white uppercase tracking-wider border-b border-indigo-950/20 pb-1.5">Design Strategy Preset</h4>
                        
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 block uppercase">Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Q4 Supply Chain Adjustment"
                            value={newScenarioName}
                            onChange={(e) => setNewScenarioName(e.target.value)}
                            className="w-full h-8 px-3 rounded bg-slate-900 border border-indigo-950 text-xs text-white focus:outline-none focus:border-indigo-700"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 block uppercase">Context Category</label>
                            <select
                              value={newScenarioCategory}
                              onChange={(e) => setNewScenarioCategory(e.target.value as any)}
                              className="w-full h-8 px-2 rounded bg-slate-900 border border-indigo-950 text-xs text-slate-300 focus:outline-none"
                            >
                              <option value="FINANCE">Finance</option>
                              <option value="WORKFORCE">Workforce</option>
                              <option value="PROCUREMENT">Procurement</option>
                              <option value="SALES">Sales</option>
                              <option value="PRODUCTION">Production</option>
                            </select>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 block uppercase">Author Role</label>
                            <input
                              type="text" disabled value={user.role}
                              className="w-full h-8 px-3 rounded bg-zinc-950 border border-indigo-950 text-xs text-slate-500"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 block uppercase">Macro Description</label>
                          <textarea
                            required rows={2}
                            placeholder="Detail strategic goals, affected systems, and metrics expectations..."
                            value={newScenarioDesc}
                            onChange={(e) => setNewScenarioDesc(e.target.value)}
                            className="w-full px-3 py-1.5 rounded bg-slate-900 border border-indigo-950 text-xs text-white focus:outline-none focus:border-indigo-700"
                          />
                        </div>

                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setShowBuilder(false)}
                            className="px-3 h-7 text-[10px] font-bold uppercase tracking-wider rounded border border-indigo-950 hover:bg-indigo-950/20 text-slate-400 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4.5 h-7 text-[10px] font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-500 rounded text-white cursor-pointer"
                          >
                            Register Preset
                          </button>
                        </div>
                      </motion.form>
                    )}

                    {/* Actual scrollable List */}
                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {filteredScenarios.length === 0 ? (
                        <p className="text-center text-xs text-slate-500 py-6">No scenario models found matching active focus.</p>
                      ) : (
                        filteredScenarios.map((scen) => (
                          <div
                            key={scen.id}
                            onClick={() => handleSelectScenario(scen)}
                            className={`p-3.5 border rounded-xl transition cursor-pointer relative ${
                              selectedScenario?.id === scen.id
                                ? "bg-indigo-950/25 border-indigo-700 shadow-sm"
                                : "bg-indigo-950/10 border-indigo-950/40 hover:bg-indigo-950/20 hover:border-indigo-950"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-slate-100">{scen.name}</span>
                              <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${getCategoryTheme(scen.category).text}`}>
                                {scen.category}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                              {scen.description}
                            </p>
                            <div className="flex items-center justify-between text-[8px] text-slate-500 mt-2">
                              <span>Created by {scen.createdBy}</span>
                              <span>{new Date(scen.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Operational instructions box */}
                  <div className="bg-[#070613]/25 border border-indigo-950/40 rounded-2xl p-5 shrink-0">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      Dynamic Ratio Indicators
                    </h3>
                    <ul className="space-y-2 text-[10px] text-slate-500 leading-relaxed">
                      <li>• **Capital ROI multipliers** are evaluated based on historical sales pipelines and active FICO margins.</li>
                      <li>• **HCM Turnover Rates** change mathematically against salary raises. Higher raises compress EBITDA but buffer supply line continuity.</li>
                      <li>• Onboarding Southwest Asia vendors decreases raw PP procurement costs by **12%** but increases carrier logistics risk level index.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* SIMULATION ACTIVE RESULTS SCREEN (Comparative charts, C-Suite advice, impact logs) */}
              {activeSimulation && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  id="simulation-results-panel"
                  className="bg-[#070613]/60 border border-indigo-950/40 rounded-3xl p-8 space-y-8"
                >
                  <div className="flex items-center justify-between border-b border-indigo-950/40 pb-6">
                    <div>
                      <span className="px-2 py-0.5 text-[8px] font-black uppercase bg-indigo-950/60 text-indigo-300 rounded border border-indigo-900/40">
                        Forecast sweep complete
                      </span>
                      <h2 className="text-lg font-bold text-white mt-2 heading-sans">
                        Scenario Projection Results: {activeSimulation.scenarioName}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Historical organizational algorithms coupled with live telemetry parameters.
                      </p>
                    </div>

                    {/* Executive control actions */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleExportStrategy}
                        type="button"
                        className="px-4 h-9 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider bg-indigo-950/40 border border-indigo-900/40 hover:bg-indigo-950/80 rounded-lg text-slate-300 transition cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Audit Export
                      </button>
                      <button
                        onClick={handleApproveStrategy}
                        type="button"
                        className="px-5 h-9 flex items-center gap-1.5 text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition tracking-wide cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4 fill-white text-emerald-600" />
                        Authorize Implementation Run
                      </button>
                    </div>
                  </div>

                  {/* Impact matrix stats column */}
                  <div className="grid grid-cols-12 gap-8 items-start">
                    
                    {/* Main Bar Chart Comparison */}
                    <div className="col-span-12 lg:col-span-6 bg-slate-950/30 p-5 border border-indigo-950/40 rounded-2xl h-[330px] flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-1 font-sans">Corporate Margin Comparison</h4>
                        <p className="text-[10px] text-slate-500">Examines baseline financials against simulated projection metrics.</p>
                      </div>

                      <div className="flex-1 w-full mt-4 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getComparisonChartData()} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#0e102b" vertical={false} />
                            <XAxis dataKey="name" stroke="#525c85" fontSize={10} tickLine={false} />
                            <YAxis
                              stroke="#525c85"
                              fontSize={9}
                              tickLine={false}
                              tickFormatter={(v) => `₹${(v / 1000).toLocaleString()}k`}
                            />
                            <Tooltip
                              contentStyle={{ backgroundColor: "#070613", borderColor: "#1e1b4b", borderRadius: "10px" }}
                              itemStyle={{ color: "#f8fafc", fontSize: 11 }}
                              labelStyle={{ color: "#a5b4fc", fontSize: 11, fontWeight: "bold" }}
                              formatter={(v) => [`₹${Number(v).toLocaleString()}`, "Amount"]}
                            />
                            <Legend wrapperStyle={{ fontSize: 10, color: "#94a3b8" }} />
                            <Bar dataKey="Baseline" fill="#312e81" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Simulated Projection" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Specific affected fields & risk dial */}
                    <div className="col-span-12 lg:col-span-6 grid grid-cols-2 gap-4 h-[330px]">
                      
                      {/* Risk and Opp Stats cards */}
                      <div className="bg-[#070613] p-5 border border-indigo-950/40 rounded-xl flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Calculated Risk Index</p>
                          <span className={`inline-block text-xl font-black mt-2 tracking-wide ${
                            activeSimulation.riskLevel === "CRITICAL" ? "text-rose-500 glow-rose" :
                            activeSimulation.riskLevel === "HIGH" ? "text-amber-500" :
                            activeSimulation.riskLevel === "MEDIUM" ? "text-yellow-400" : "text-emerald-400"
                          }`}>
                            {activeSimulation.riskLevel}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed mt-2">
                          Evaluates raw material procurement pipelines and regulatory MM constraints.
                        </p>
                      </div>

                      <div className="bg-[#070613] p-5 border border-indigo-950/40 rounded-xl flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Opportunity Success score</p>
                          <span className="text-3xl font-black mt-1 text-white block">
                            {activeSimulation.opportunityScore}<span className="text-slate-500 text-xs font-normal"> / 100</span>
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed mt-2">
                          Predicts product-line adoption curves, workforce throughput indicators.
                        </p>
                      </div>

                      {/* Affected Enterprise departments registry */}
                      <div className="col-span-2 bg-[#070613] p-5 border border-indigo-950/40 rounded-xl flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-2">Affected SAP ERP Mapping Modules</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {activeSimulation.affectedDepts.map(dept => (
                              <span key={dept} className="px-2.5 py-1 text-[10px] font-black tracking-wide uppercase rounded bg-indigo-950/40 border border-indigo-900/50 text-indigo-300">
                                {dept === "FICO" ? "Finance Controlling (FICO)" :
                                 dept === "MM" ? "Materials Mgmt (MM)" :
                                 dept === "SD" ? "Sales Distribution (SD)" :
                                 dept === "HCM" ? "Personnel HCM" :
                                 dept === "PP" ? "Production (PP)" : dept}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-3 border-t border-indigo-950/45 pt-2 leading-none">
                          Changes automatically align and update related sub-ledgers.
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* SCENARIO GENERATIVE PLANNING ENGINE PATHWAYS (3 columns: best, worst, most likely comments) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Best Case Column */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-indigo-950/5 via-indigo-950/10 to-indigo-950/5 border border-emerald-950/40 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-full filter blur-xl" />
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          <h4 className="text-xs font-black uppercase text-slate-200 tracking-wider">Best Case Scenario</h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {activeSimulation.projections.bestCase.commentary}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-indigo-950/30">
                        <span className="text-[10px] text-slate-500 uppercase block">Projected Profitability</span>
                        <span className="text-sm font-extrabold text-emerald-400 mt-0.5 block">
                          ₹{Math.round(activeSimulation.projections.bestCase.profit).toLocaleString()} / quarter
                        </span>
                      </div>
                    </div>

                    {/* Most Likely Column */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-indigo-950/10 via-indigo-950/15 to-[#070613] border border-indigo-950 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/5 rounded-full filter blur-xl" />
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                          <h4 className="text-xs font-black uppercase text-slate-200 tracking-wider">Most Likely Pathway</h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {activeSimulation.projections.mostLikely.commentary}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-indigo-950/30">
                        <span className="text-[10px] text-slate-500 uppercase block">Expected Profitability</span>
                        <span className="text-sm font-extrabold text-[#7471ff] mt-0.5 block">
                          ₹{Math.round(activeSimulation.projections.mostLikely.profit).toLocaleString()} / quarter
                        </span>
                      </div>
                    </div>

                    {/* Worst Case Column */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-indigo-950/5 via-indigo-950/10 to-indigo-950/5 border border-rose-950/30 relative overflow-hidden flex flex-col justify-between">
                      <div className="absolute top-0 right-0 w-12 h-12 bg-rose-500/5 rounded-full filter blur-xl" />
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                          <h4 className="text-xs font-black uppercase text-slate-200 tracking-wider">Worst Case Risks</h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {activeSimulation.projections.worstCase.commentary}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-indigo-950/30">
                        <span className="text-[10px] text-slate-500 uppercase block">Mitigated Profitability</span>
                        <span className="text-sm font-extrabold text-rose-400 mt-0.5 block">
                          ₹{Math.round(activeSimulation.projections.worstCase.profit).toLocaleString()} / quarter
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* C-SUITE ADVISORS STRATEGIC ADVICE PERSPECTIVES */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-indigo-950/20 pb-2">
                      C-Suite AI Strategic Panel Reviews
                    </h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* CEO Card */}
                      <div className="bg-[#070613] p-5 rounded-2xl border border-indigo-950/45 space-y-3 relative">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-indigo-900/30 rounded-full border border-indigo-800/40 flex items-center justify-center font-extrabold text-xs text-indigo-400 shrink-0">
                            CEO
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white leading-none">AI Executive Board</h4>
                            <span className="text-[9px] text-[#7d7aff] uppercase block mt-1 font-semibold">Chief Executive officer</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 italic leading-relaxed">
                          "{activeSimulation.cSuiteAdvisor.ceo}"
                        </p>
                      </div>

                      {/* CFO Card */}
                      <div className="bg-[#070613] p-5 rounded-2xl border border-indigo-950/45 space-y-3 relative">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-emerald-900/30 rounded-full border border-emerald-800/40 flex items-center justify-center font-extrabold text-xs text-emerald-400 shrink-0">
                            CFO
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white leading-none">FICO Analytics Suite</h4>
                            <span className="text-[9px] text-emerald-400 uppercase block mt-1 font-semibold">Chief Financial officer</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 italic leading-relaxed">
                          "{activeSimulation.cSuiteAdvisor.cfo}"
                        </p>
                      </div>

                      {/* COO Card */}
                      <div className="bg-[#070613] p-5 rounded-2xl border border-indigo-950/45 space-y-3 relative">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-amber-900/30 rounded-full border border-amber-800/40 flex items-center justify-center font-extrabold text-xs text-amber-400 shrink-0">
                            COO
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white leading-none">Global Operations Board</h4>
                            <span className="text-[9px] text-amber-400 uppercase block mt-1 font-semibold">Chief Operating officer</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 italic leading-relaxed">
                          "{activeSimulation.cSuiteAdvisor.coo}"
                        </p>
                      </div>

                    </div>
                  </div>

                </motion.div>
              )}

            </motion.div>
          )}

          {/* SUBTAB 2 - APPROVED DECISION REGISTRY (Strategy table center) */}
          {activeSubTab === "history" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-[#070613]/50 border border-indigo-950/40 rounded-3xl p-6 backdrop-blur space-y-4"
              id="approved-decisions-registry"
            >
              <div>
                <h2 className="text-sm font-bold text-slate-200 uppercase tracking-widest font-sans">Authorized Corporate Strategies Log</h2>
                <p className="text-xs text-slate-500 mt-1">Audit sweep of strategic actions legally signed-off by Executive C-Suite officials.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-indigo-950 text-slate-500 font-semibold">
                      <th className="py-3 px-4">Authorized Decision</th>
                      <th className="py-3 px-4">Signed-Off Official</th>
                      <th className="py-3 px-4">Authorization Stamp</th>
                      <th className="py-3 px-4 text-center">Opportunity Index</th>
                      <th className="py-3 px-4">Direct margin impact</th>
                      <th className="py-3 px-4">Risk level</th>
                      <th className="py-3 px-4 text-right">Registry Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedStrategies.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-slate-500 py-10">No signed strategic scenarios verified in registry.</td>
                      </tr>
                    ) : (
                      approvedStrategies.map(strat => (
                        <tr key={strat.id} className="border-b border-indigo-950/20 hover:bg-indigo-950/5 transition">
                          <td className="py-4 px-4 text-slate-200 font-bold">{strat.scenarioName}</td>
                          <td className="py-4 px-4 font-sans text-slate-300">
                            <div>{strat.approvedBy}</div>
                            <span className="text-[10px] text-slate-500 uppercase">{strat.role}</span>
                          </td>
                          <td className="py-4 px-4 text-slate-400 font-mono text-[10px]">
                            {new Date(strat.date).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-center text-white font-mono font-bold">
                            {strat.opportunityScore}/100
                          </td>
                          <td className="py-4 px-4 text-slate-300 font-mono text-[11px]">
                            {strat.financialImpact}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                              strat.riskLevel === "LOW" ? "text-emerald-400 border-emerald-950/60 bg-emerald-950/25" :
                              strat.riskLevel === "MEDIUM" ? "text-amber-400 border-amber-950/60 bg-amber-950/25" :
                              "text-rose-400 border-rose-950/60 bg-rose-950/25"
                            }`}>
                              {strat.riskLevel}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-500/10 text-emerald-400">
                              SIGNED COMPLIANT
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* SUBTAB 3 - TACTICAL ANALYTICS INSIGHTS */}
          {activeSubTab === "analytics" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
              id="tactical-analytics-view"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Historical Outcomes sweep log */}
                <div className="bg-[#070613]/50 border border-indigo-950/40 rounded-3xl p-6 backdrop-blur">
                  <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest mb-4">Historical Realized Outcomes Log</h3>
                  
                  <div className="space-y-4">
                    {analytics?.historicalOutcomes.map(hist => (
                      <div key={hist.id} className="p-4 rounded-xl bg-slate-950/25 border border-indigo-950/45">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-bold text-xs">{hist.goal}</span>
                          <span className="px-2 py-0.5 text-[8px] font-black bg-emerald-950/40 text-emerald-400 rounded">
                            {hist.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2 mt-3 pt-3.5 border-t border-indigo-950/20 text-center font-mono">
                          <div>
                            <span className="text-[8px] text-slate-500 block uppercase">Period</span>
                            <span className="text-[10px] text-slate-300 font-bold block mt-0.5">{hist.period}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block uppercase">Expected Index</span>
                            <span className="text-[10px] text-white font-bold block mt-0.5">{hist.expectedROI}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block uppercase">Actual Realized</span>
                            <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">{hist.actualROI}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-500 block uppercase">Simulation Accuracy</span>
                            <span className="text-[10px] text-indigo-400 font-bold block mt-0.5">{hist.accuracy}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Accuracy Gauge Dial and strategy logs */}
                <div className="bg-[#070613]/50 border border-indigo-950/40 rounded-3xl p-6 backdrop-blur flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest mb-1.5">Simulation Model Validation Calibration</h3>
                    <p className="text-xs text-slate-500">Evaluates current-quarter actual outcomes against mathematical simulator bounds.</p>
                  </div>

                  <div className="flex flex-col items-center justify-center py-5 space-y-4">
                    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                      <div className="absolute inset-0 rounded-full border-4 border-dashed border-indigo-950" />
                      <div className="absolute inset-2 rounded-full border border-indigo-700/20 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-white">{analytics?.simulationAccuracy || 96.8}%</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">SLA Accuracy Meter</span>
                      </div>
                    </div>

                    <div className="max-w-sm text-center">
                      <p className="text-xs text-slate-400 leading-relaxed font-sans mt-2">
                        Predictive algorithms score **{analytics?.simulationAccuracy || 96.8}%** on backtested 2026 data. Model boundaries remain valid.
                      </p>
                    </div>
                  </div>

                  <div className="bg-indigo-950/10 border border-indigo-950/40 p-4 rounded-xl flex items-center gap-3 mt-4">
                    <ShieldAlert className="w-5 h-5 text-indigo-400 shrink-0" />
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      All calculations utilize double-entry accounting constraints from the live FICO ledger to guarantee simulated actions retain perfect real fiscal integrity.
                    </p>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>

      </div>
    </div>
  );
}
