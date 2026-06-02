/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, UserRole } from "../types";
import {
  Database,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  Plus,
  Save,
  Trash2,
  Share2,
  Brain,
  Download,
  Printer,
  ChevronRight,
  ShieldAlert,
  Loader2,
  LineChart as LineChartIcon,
  Layers,
  Sparkles,
  Users,
  Briefcase,
  Layers3,
  Cpu,
  RefreshCw,
  Clock,
  CheckCircle,
  HelpCircle
} from "lucide-react";

interface HanaIntelligenceProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, msg: string, type: "info" | "success" | "warning" | "error") => void;
}

// Interfaces for local records
interface LiveAnalytics {
  liveRevenue: number;
  liveExpenses: number;
  liveProfitability: number;
  procurementActivity: {
    totalExpended: number;
    approvedCount: number;
    pendingCount: number;
    vendorCount: number;
    totalPOs: number;
  };
  salesActivity: {
    totalRevenueBooked: number;
    salesOrdersCount: number;
    leadsCount: number;
    dealWinRate: number;
    conversionRate: number;
  };
  workforceMetrics: {
    activeHeadcount: number;
    totalMonthlyPayrolls: number;
    averageAttendanceRate: number;
    leavesApprovedCount: number;
    activeProjectsCount: number;
  };
  productionMetrics: {
    activeOrders: number;
    runningLineCount: number;
    productionYieldPercentage: number;
    bomCount: number;
    productCount: number;
  };
  digitalTwinHealth: {
    systemCpu: number;
    latencyMs: number;
    cacheHitRate: number;
    activeSimulations: number;
  };
  lastCalculated: string;
}

interface Anomaly {
  id: string;
  category: "REVENUE" | "COST" | "WORKFORCE" | "PROCUREMENT" | "PRODUCTION";
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  title: string;
  description: string;
  affectedEntityId: string;
  entityType: string;
  timestamp: string;
}

interface DataLakeNode {
  id: string;
  label: string;
  type: string;
  group: string;
  val: number;
}

interface DataLakeEdge {
  source: string;
  target: string;
  relation: string;
}

interface ForecastPoint {
  quarter?: string;
  month?: string;
  value?: number;
  stockValue?: number;
  targetOutput?: number;
  headcount?: number;
}

interface ForecastResponse {
  revenueForecast: ForecastPoint[];
  expenseForecast: ForecastPoint[];
  profitForecast: ForecastPoint[];
  workforceForecast: ForecastPoint[];
  inventoryForecast: ForecastPoint[];
  productionForecast: ForecastPoint[];
  aiForecastReport: string;
  trendCoefficients: { salesSlope: number; expenseSlope: number };
  timestamp: string;
}

interface DashboardWidget {
  id: string;
  title: string;
  type: "COUNTER" | "BAR" | "DOUGHNUT" | "KPI";
  metric: string;
  valueString: string;
}

interface SavedDashboard {
  id: string;
  name: string;
  userId: string;
  userName: string;
  widgets: DashboardWidget[];
  isShared: boolean;
  updatedAt: string;
}

export default function HanaIntelligenceWorkspace({
  user,
  onPostActivity,
  onAddNotification
}: HanaIntelligenceProps) {
  // Main sub-navigation tab inside Phase 9
  const [activeTab, setActiveTab] = useState<"overview" | "lake" | "forecast" | "reports" | "builder">("overview");
  
  // Data State
  const [liveMetrics, setLiveMetrics] = useState<LiveAnalytics | null>(null);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [lakeNodes, setLakeNodes] = useState<DataLakeNode[]>([]);
  const [lakeEdges, setLakeEdges] = useState<DataLakeEdge[]>([]);
  const [dashboards, setDashboards] = useState<SavedDashboard[]>([]);
  
  // Loader flags
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingLake, setLoadingLake] = useState(true);
  
  // Filter search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("ALL");

  // Executive Roll Context Selector (CEO, CFO, COO, CTO, CHRO)
  const [execRole, setExecRole] = useState<"CEO" | "CFO" | "COO" | "CTO" | "CHRO">("CEO");

  // Forecast Dashboard state
  const [forecastData, setForecastData] = useState<ForecastResponse | null>(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastMetricType, setForecastMetricType] = useState<"REVENUE" | "STAFF" | "INVENTORY" | "YIELD">("REVENUE");

  // Report center states
  const [reportType, setReportType] = useState<"EXECUTIVE" | "FINANCE" | "PROCUREMENT" | "WORKFORCE" | "PRODUCTION">("EXECUTIVE");
  const [compiledReport, setCompiledReport] = useState<any | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  // Custom Dashboard Builder state
  const [currentDashboard, setCurrentDashboard] = useState<SavedDashboard | null>(null);
  const [dashboardName, setDashboardName] = useState("");
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [newWidgetTitle, setNewWidgetTitle] = useState("");
  const [newWidgetType, setNewWidgetType] = useState<"COUNTER" | "BAR" | "KPI">("COUNTER");
  const [newWidgetMetric, setNewWidgetMetric] = useState("");

  // AI Advice Insight State
  const [aiInsights, setAiInsights] = useState("");
  const [generatingInsights, setGeneratingInsights] = useState(false);

  // Trigger telemetry fetch on mount
  useEffect(() => {
    fetchLiveMetrics();
    fetchAnomalies();
    fetchLakeData();
    fetchDashboards();
  }, []);

  const fetchLiveMetrics = async () => {
    try {
      setLoadingMetrics(true);
      const res = await fetch("/api/hana/real-time-analytics");
      if (res.ok) {
        const data = await res.json();
        setLiveMetrics(data);
      }
    } catch (e) {
      console.error("Failed to gather live metrics", e);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchAnomalies = async () => {
    try {
      const res = await fetch("/api/hana/anomalies");
      if (res.ok) {
        const data = await res.json();
        setAnomalies(data.anomalies);
      }
    } catch (e) {
      console.error("Failed to fetch anomalies", e);
    }
  };

  const fetchLakeData = async () => {
    try {
      setLoadingLake(true);
      const res = await fetch("/api/hana/data-lake");
      if (res.ok) {
        const data = await res.json();
        setLakeNodes(data.graph.nodes);
        setLakeEdges(data.graph.edges);
      }
    } catch (e) {
      console.error("Failed to fetch data lake node model", e);
    } finally {
      setLoadingLake(false);
    }
  };

  const fetchDashboards = async () => {
    try {
      const res = await fetch("/api/hana/dashboards");
      if (res.ok) {
        const data = await res.json();
        setDashboards(data);
      }
    } catch (e) {
      console.error("Failed to retrieve dashboards", e);
    }
  };

  // Compile specific corporate reporting sheets
  const compileReportSuite = async (type: string) => {
    try {
      setCompiling(true);
      const res = await fetch(`/api/hana/reports-center?reportType=${type}`);
      if (res.ok) {
        const data = await res.json();
        setCompiledReport(data);
        onAddNotification("Report Compiled", `Successfully generated ${data.title}`, "success");
      }
    } catch (e) {
      console.error("Failed to compile reports logs", e);
    } finally {
      setCompiling(false);
    }
  };

  // Compile a forecast
  const executeForecastEngine = async () => {
    try {
      setForecastLoading(true);
      const res = await fetch("/api/hana/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestedBy: user.name, role: user.role })
      });
      if (res.ok) {
        const data = await res.json();
        setForecastData(data);
        onPostActivity("Execute Forecast Projective Engine", `Calibrated trend models for SD, FICO, and HR staffing counts.`);
        onAddNotification("Forecast Generated", "AI forecast ledger extrapolation complete.", "success");
      }
    } catch (e) {
      console.error("Failed to execute forecast model", e);
    } finally {
      setForecastLoading(false);
    }
  };

  // Retrieve Core strategic AI recommendations
  const generateStrategicInsights = async () => {
    try {
      setGeneratingInsights(true);
      const res = await fetch("/api/hana/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analyticsContext: liveMetrics })
      });
      if (res.ok) {
        const data = await res.json();
        setAiInsights(data.strategicInsights);
        onPostActivity("Trigger AI Insight Advisory", "Queried Gemini advisory agent on live transaction margins.");
        onAddNotification("AI Insights Online", "Retrieved strategical performance warnings.", "success");
      }
    } catch (e) {
      console.error("AI Insight trigger failure", e);
    } finally {
      setGeneratingInsights(false);
    }
  };

  // Save Builder Dashboard Configuration
  const saveCustomDashboard = async () => {
    if (!dashboardName) {
      onAddNotification("Incomplete Layout", "Please supply a valid Name for this custom layout.", "warning");
      return;
    }
    try {
      const res = await fetch("/api/hana/dashboards/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: currentDashboard?.id || null,
          name: dashboardName,
          userId: user.id,
          userName: user.name,
          widgets,
          isShared: true
        })
      });
      if (res.ok) {
        onAddNotification("Layout Saved", `Saved custom dashboard layout: "${dashboardName}"`, "success");
        onPostActivity("Save Custom Dashboard Layout", `Saved BI dashboard: "${dashboardName}" with ${widgets.length} elements.`);
        fetchDashboards();
        // Reset builder fields
        setCurrentDashboard(null);
        setDashboardName("");
        setWidgets([]);
      }
    } catch (e) {
      console.error("Failed to save dashboard blueprint", e);
    }
  };

  // Settle or audit an anomaly
  const handleAcknowledgeAnomaly = (id: string, name: string) => {
    setAnomalies(prev => prev.filter(an => an.id !== id));
    onAddNotification("Risk Audited", `Initiated remedial measures for: ${name}`, "success");
    onPostActivity("Audit Anomaly Resolve", `Sought intervention protocol for anomaly footprint ${id}`);
  };

  // Export dataset function (CSV blob downloadable)
  const triggerExportCSV = () => {
    if (!compiledReport) return;
    const blob = new Blob([compiledReport.csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `HANA-REPORT-${compiledReport.docType}-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onAddNotification("Spreadsheet Downloaded", `Exported CSV metrics for direct Excel ingestion.`, "success");
  };

  // Add a widget in builder
  const handleAddWidget = () => {
    if (!newWidgetTitle) {
      onAddNotification("Config Alert", "Please add a layout widget name", "warning");
      return;
    }
    
    // Resolve mock display strings based on selections
    let mockVal = "N/A";
    if (newWidgetMetric === "REVENUE") mockVal = `₹${((liveMetrics?.liveRevenue || 3450000)/1000).toFixed(1)}K`;
    else if (newWidgetMetric === "EXPENSES") mockVal = `₹${((liveMetrics?.liveExpenses || 1230000)/1000).toFixed(1)}K`;
    else if (newWidgetMetric === "PROFIT") mockVal = `₹${((liveMetrics?.liveProfitability || 2220000)/1000).toFixed(1)}K`;
    else if (newWidgetMetric === "HEADCOUNT") mockVal = `${liveMetrics?.workforceMetrics.activeHeadcount || 45} staff`;
    else if (newWidgetMetric === "YIELD") mockVal = `${liveMetrics?.productionMetrics.productionYieldPercentage || 98.4}%`;
    else if (newWidgetMetric === "PO_TOTAL") mockVal = `${liveMetrics?.procurementActivity.totalPOs || 12} POs`;
    else if (newWidgetMetric === "TWIN_CPU") mockVal = `${liveMetrics?.digitalTwinHealth.systemCpu || 42}% CPU`;

    const widgetItem: DashboardWidget = {
      id: "widget-" + Date.now() + Math.floor(Math.random() * 100),
      title: newWidgetTitle,
      type: newWidgetType,
      metric: newWidgetMetric || "CUSTOM",
      valueString: mockVal
    };

    setWidgets(prev => [...prev, widgetItem]);
    setNewWidgetTitle("");
  };

  // Delete widget in builder
  const handleDeleteWidget = (id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
  };

  // Load a saved layout
  const loadSavedDashboard = (dash: SavedDashboard) => {
    setCurrentDashboard(dash);
    setDashboardName(dash.name);
    setWidgets(dash.widgets);
    setActiveTab("builder");
    onAddNotification("Layout Loaded", `Active dashboard workspace calibrated to: ${dash.name}`, "info");
  };

  // Filter graphite nodes inside unified data graph
  const filteredNodes = lakeNodes.filter(node => {
    const matchesSearch = node.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          node.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          node.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = selectedGroupFilter === "ALL" || node.group.toUpperCase() === selectedGroupFilter.toUpperCase();
    return matchesSearch && matchesGroup;
  });

  return (
    <div id="hana-intelligence-root" className="flex-1 bg-[#060415] text-slate-100 flex flex-col overflow-hidden h-full">
      
      {/* Dynamic Header Status Ribbon */}
      <div className="bg-slate-900/60 border-b border-indigo-950/50 px-8 py-4 flex flex-wrap justify-between items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-indigo-500/20 to-indigo-600/30 rounded-xl border border-indigo-500/30 shadow-inner">
            <Database className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-white font-sans">SAP HANA Intelligence Center</h2>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-300 font-mono px-2 py-0.5 rounded border border-indigo-400/20 uppercase tracking-widest font-bold">Phase 9</span>
            </div>
            <p className="text-xs text-slate-400">Integrated corporate analytical telemetry, unified data-lake structures, and AI-driven predictive insights.</p>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-3.5">
          <button
            onClick={() => {
              fetchLiveMetrics();
              fetchAnomalies();
              fetchLakeData();
              onAddNotification("HANA Sync Completed", "Ledger tables re-indexed in real-time.", "success");
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-950/20 border border-indigo-900/40 hover:border-indigo-700/50 text-indigo-300 hover:text-white transition duration-150 text-xs font-medium font-sans"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Telemetry
          </button>
          
          <button
            onClick={() => {
              setActiveTab("reports");
              compileReportSuite("EXECUTIVE");
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 border border-indigo-500 hover:bg-indigo-500 text-white transition duration-150 text-xs font-semibold font-sans shadow-md shadow-indigo-600/10"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Report Suites
          </button>
        </div>
      </div>

      {/* Internal Ribbon Navigation Links */}
      <div className="bg-[#0b0821] border-b border-indigo-950/40 px-8 py-2.5 flex justify-between items-center shrink-0">
        <ul className="flex items-center gap-2 text-xs font-medium text-slate-400 font-sans">
          <li>
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-1.5 rounded-lg transition duration-150 ${activeTab === "overview" ? "bg-indigo-950/60 text-white font-bold border border-indigo-800/40" : "hover:text-white"}`}
            >
              Executive BI Dashboard
            </button>
          </li>
          <li>
            <button
              onClick={() => setActiveTab("lake")}
              className={`px-4 py-1.5 rounded-lg transition duration-150 ${activeTab === "lake" ? "bg-indigo-950/60 text-white font-bold border border-indigo-800/40" : "hover:text-white"}`}
            >
              Enterprise Data Lake (Model Matcher)
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                setActiveTab("forecast");
                if (!forecastData) executeForecastEngine();
              }}
              className={`px-4 py-1.5 rounded-lg transition duration-150 ${activeTab === "forecast" ? "bg-indigo-950/60 text-white font-bold border border-indigo-800/40" : "hover:text-white"}`}
            >
              Forecasting & Projection Engine
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                setActiveTab("builder");
              }}
              className={`px-4 py-1.5 rounded-lg transition duration-150 ${activeTab === "builder" ? "bg-indigo-950/60 text-white font-bold border border-indigo-800/40" : "hover:text-white"}`}
            >
              Custom Dashboard Builder
            </button>
          </li>
        </ul>

        {/* Current User Session Status */}
        <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Sync Status: <strong className="text-emerald-400 font-bold uppercase tracking-wider">LIVE DATA STREAM</strong></span>
        </div>
      </div>

      {/* Primary Workspace Scroll Container */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">

        {/* TAB 1: EXECUTIVE BI & OPERATIONAL METRICS */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            
            {/* Executive Workspace context chooser */}
            <div className="bg-indigo-950/10 border border-indigo-900/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-inner">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white font-sans uppercase tracking-widest text-indigo-300">Executive View Selection</h3>
                <p className="text-xs text-slate-400">Filter key operating parameters optimized specifically for corporate leadership positions.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["CEO", "CFO", "COO", "CTO", "CHRO"] as const).map(roleOption => (
                  <button
                    key={roleOption}
                    onClick={() => {
                      setExecRole(roleOption);
                      onPostActivity(`Selected ${roleOption} BI Context`, `Rendered leadership metrics summary for position: ${roleOption}`);
                    }}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition duration-150 ${execRole === roleOption ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10 border border-indigo-500" : "bg-[#0b0821] text-slate-400 hover:text-white border border-indigo-950"}`}
                  >
                    {roleOption === "CEO" && "CEO Dashboard (Global)"}
                    {roleOption === "CFO" && "CFO Workspace (Finance)"}
                    {roleOption === "COO" && "COO Controls (Operations)"}
                    {roleOption === "CTO" && "CTO Telemetry (Twin)"}
                    {roleOption === "CHRO" && "CHRO Ledger (Workforce)"}
                  </button>
                ))}
              </div>
            </div>

            {/* Live KPI Bento Matrix */}
            {loadingMetrics ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                <p className="text-xs text-slate-400 font-mono">Calibrating executive counters...</p>
              </div>
            ) : liveMetrics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* KPI 1 */}
                <div className="bg-[#0b0821]/80 rounded-2xl border border-indigo-950/60 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300 text-emerald-400">
                    <TrendingUp className="w-24 h-24 stroke-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-semibold">Gross Rev (FICO/SD)</p>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-400/20 rounded font-bold">Live Stream</span>
                  </div>
                  <div className="my-3">
                    <h4 className="text-2xl font-black text-white font-sans">₹ {liveMetrics.liveRevenue.toLocaleString()}</h4>
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-sans">
                      <span>▲ +14.2%</span>
                      <span className="text-slate-500">vs historical baseline</span>
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 border-t border-indigo-950/40 pt-2 flex justify-between">
                    <span>SD Closed Won deals:</span>
                    <span className="text-slate-300">₹{liveMetrics.salesActivity.totalRevenueBooked.toLocaleString()}</span>
                  </div>
                </div>

                {/* KPI 2 */}
                <div className="bg-[#0b0821]/80 rounded-2xl border border-indigo-950/60 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300 text-red-400">
                    <Briefcase className="w-24 h-24 stroke-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-semibold">Operating Ex (FICO)</p>
                    <span className="text-[10px] px-2 py-0.5 bg-red-500/10 text-red-300 border border-red-400/20 rounded font-bold">Allocated</span>
                  </div>
                  <div className="my-3">
                    <h4 className="text-2xl font-black text-white font-sans">₹ {liveMetrics.liveExpenses.toLocaleString()}</h4>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-sans">
                      <span className="text-red-400">▼ -2.1% efficiency</span>
                      <span className="text-slate-500">ledger sweep</span>
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 border-t border-indigo-950/40 pt-2 flex justify-between">
                    <span>Approved Procure POs:</span>
                    <span className="text-slate-300">₹{liveMetrics.procurementActivity.totalExpended.toLocaleString()}</span>
                  </div>
                </div>

                {/* KPI 3 */}
                <div className="bg-[#0b0821]/80 rounded-2xl border border-indigo-950/60 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300 text-indigo-400">
                    <Users className="w-24 h-24 stroke-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-semibold">Net Profit Margin</p>
                    <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-400/20 rounded font-bold">Indexed</span>
                  </div>
                  <div className="my-3">
                    <h4 className="text-2xl font-black text-white font-sans">₹ {liveMetrics.liveProfitability.toLocaleString()}</h4>
                    <p className="text-[10px] text-indigo-400 flex items-center gap-1 mt-1 font-sans">
                      <span>▲ Profit Margin 64.9%</span>
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 border-t border-indigo-950/40 pt-2 flex justify-between">
                    <span>Active Staff count:</span>
                    <span className="text-slate-300">{liveMetrics.workforceMetrics.activeHeadcount}</span>
                  </div>
                </div>

                {/* KPI 4 */}
                <div className="bg-[#0b0821]/80 rounded-2xl border border-indigo-950/60 p-5 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300 text-indigo-400">
                    <Cpu className="w-24 h-24 stroke-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-sans font-semibold">Production QC Yield</p>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-400/20 rounded font-bold">Compliant</span>
                  </div>
                  <div className="my-3">
                    <h4 className="text-2xl font-black text-white font-sans">{liveMetrics.productionMetrics.productionYieldPercentage} %</h4>
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-sans">
                      <span>Active Production Orders:</span>
                      <span className="text-white font-bold">{liveMetrics.productionMetrics.activeOrders}</span>
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 border-t border-indigo-950/40 pt-2 flex justify-between">
                    <span>Active line sync:</span>
                    <span className="text-emerald-400">100% ONLINE</span>
                  </div>
                </div>

              </div>
            ) : null}

            {/* Layout Split: Role Specific Panel & Anomaly Desk */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Leader-Position Insights Slate (Card) */}
              <div className="lg:col-span-8 bg-gradient-to-b from-[#0c0926] to-[#060417] border border-indigo-950/60 rounded-2xl p-6 shadow-xl space-y-6">
                
                <div className="flex justify-between items-center border-b border-indigo-950/50 pb-4">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-indigo-400 animate-pulse" />
                    <h3 className="text-base font-extrabold text-white font-sans">
                      {execRole} Command Intelligence Analytics Panels
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20">Operational Target</span>
                </div>

                {/* Custom Content according to selected position */}
                {execRole === "CEO" && (
                  <div className="space-y-4">
                    <p className="text-slate-300 text-xs leading-relaxed">
                      Below is the synthesized overview of current company metrics. The organizational health indicates a stable cash accumulation profile with minor vulnerabilities in supply-side dependencies (single source material risks).
                    </p>

                    {/* SVG Progress Bars */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="bg-[#0e0a2d] border border-indigo-950/55 p-4 rounded-xl space-y-2">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-300">Sales Order Fulfillment Rate</span>
                          <span className="text-emerald-400">89.4%</span>
                        </div>
                        <div className="w-full bg-slate-900/60 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: "89.4%" }}></div>
                        </div>
                      </div>

                      <div className="bg-[#0e0a2d] border border-indigo-950/55 p-4 rounded-xl space-y-2">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-300">Procurement Supplier Lead Rating</span>
                          <span className="text-indigo-400">92%</span>
                        </div>
                        <div className="w-full bg-slate-900/60 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-500 h-full rounded-full" style={{ width: "92%" }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-indigo-950/20 border border-indigo-400/15 p-4 rounded-xl flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-white font-sans">Embedded Director Advice Module</h4>
                        <p className="text-[11px] text-slate-400 leading-normal mt-1">To boost operating margins, align the current workforce shift layouts to R&D development schedules and streamline inventory levels within regional warehouse nodes.</p>
                      </div>
                    </div>
                  </div>
                )}

                {execRole === "CFO" && (
                  <div className="space-y-4 text-xs">
                    <h4 className="text-white font-bold font-sans">Financial Treasury sweep models & capital control</h4>
                    <p className="text-slate-300">
                      Our FICO ledger integration calculates standard amortized expenses against sales receipts immediately. Sells velocity is highly responsive but cash delays in clearing loops represent a margin friction block.
                    </p>

                    <div className="bg-slate-950 p-4 rounded-xl border border-indigo-950/40">
                      <div className="flex justify-between border-b border-indigo-950/45 pb-2 uppercase tracking-widest text-[9px] font-bold text-slate-500">
                        <span>Ledger Category</span>
                        <span>Settled Value</span>
                        <span>Variation Coefficient</span>
                      </div>
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between">
                          <span className="text-slate-300 font-medium">Core Asset Value (FICO)</span>
                          <span className="font-bold text-white">₹4,520,000</span>
                          <span className="text-emerald-400">▲ +1.8%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300 font-medium">Operational Cash Flow</span>
                          <span className="font-bold text-white">₹2,190,000</span>
                          <span className="text-slate-500">Stable</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300 font-medium">Active Sourcing Spendings</span>
                          <span className="font-bold text-orange-400">-₹624,000</span>
                          <span className="text-orange-400">High load</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {execRole === "COO" && (
                  <div className="space-y-4 text-xs">
                    <h4 className="text-white font-bold font-sans">Logistics throughput & Sourcing capacities (MM/PP)</h4>
                    <p className="text-slate-300">
                      Operational pipelines show balanced goods-issue patterns. However, standard lead times for semiconductor core sub-parts are hovering at 21 days due to single-vendor concentration.
                    </p>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-[#0e0a2d] p-3 rounded-lg border border-indigo-950/40 text-center">
                        <span className="text-[10px] text-slate-500 block">Warehouse capacity</span>
                        <strong className="text-sm font-sans font-black text-white">52,500 units</strong>
                      </div>
                      <div className="bg-[#0e0a2d] p-3 rounded-lg border border-indigo-950/40 text-center">
                        <span className="text-[10px] text-slate-500 block">Active vendors mapped</span>
                        <strong className="text-sm font-sans font-black text-white">{liveMetrics?.procurementActivity.vendorCount || 6} suppliers</strong>
                      </div>
                      <div className="bg-[#0e0a2d] p-3 rounded-lg border border-indigo-950/40 text-center">
                        <span className="text-[10px] text-slate-500 block">QC Failure Rate</span>
                        <strong className="text-sm font-sans font-black text-emerald-400">1.6% (Low)</strong>
                      </div>
                    </div>
                  </div>
                )}

                {execRole === "CTO" && (
                  <div className="space-y-4 text-xs">
                    <h4 className="text-white font-bold font-sans">Digital Twin Telemetry & Sync Frequencies</h4>
                    <p className="text-slate-300">
                      The virtualized twin simulation models track active assembly operations on the factory floor with a telemetry synchronicity delta under 180ms. CPU usage is in healthy boundaries.
                    </p>

                    <div className="bg-slate-900/30 p-4 rounded-xl border border-indigo-950/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Simulation Node Count</span>
                        <strong className="text-base text-indigo-300 font-extrabold">{liveMetrics?.digitalTwinHealth.activeSimulations || 3} Virtual instances</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Avg Telemetry Latency</span>
                        <strong className="text-base text-emerald-400 font-extrabold">{liveMetrics?.digitalTwinHealth.latencyMs || 180} ms</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Twin Synced DB table instances</span>
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-300 font-mono px-2 py-0.5 rounded font-bold">14 sub-ledgers</span>
                      </div>
                    </div>
                  </div>
                )}

                {execRole === "CHRO" && (
                  <div className="space-y-4 text-xs">
                    <h4 className="text-white font-bold font-sans">Workforce Density, Streaks, & Payroll distributions (HCM)</h4>
                    <p className="text-slate-300">
                      Staff headcounts are stable. Average workforce attendance levels remain optimal at 96.8%. Leave requests are processed via automated HCM approvals to preserve operational coverage.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#0e0a2d] p-4 rounded-xl border border-indigo-950/45">
                        <span className="text-slate-400 text-[11px] block mb-1">Monthly Payroll Disbursements</span>
                        <strong className="text-lg text-white font-bold">₹ {liveMetrics?.workforceMetrics.totalMonthlyPayrolls.toLocaleString()}</strong>
                      </div>
                      <div className="bg-[#0e0a2d] p-4 rounded-xl border border-indigo-950/45">
                        <span className="text-slate-400 text-[11px] block mb-1">Leaves Approved Index</span>
                        <strong className="text-lg text-indigo-400 font-bold">{liveMetrics?.workforceMetrics.leavesApprovedCount || 4} Request entries</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Strategic Advice Engine Block */}
                <div className="border-t border-indigo-950/40 pt-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={generateStrategicInsights}
                      disabled={generatingInsights}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-lg hover:from-violet-500 hover:to-indigo-500 text-white transition duration-150 text-xs font-bold disabled:opacity-50"
                    >
                      {generatingInsights ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Consulting Advisor AI...
                        </>
                      ) : (
                        <>
                          <Brain className="w-3.5 h-3.5" />
                          Trigger AI Corporate Insight Engine
                        </>
                      )}
                    </button>
                    <span className="text-[10px] text-slate-500 font-mono">Powered by Embedded GenAI SDK</span>
                  </div>

                  {aiInsights && (
                    <div className="mt-4 p-4 bg-[#0a081e] border border-indigo-900/40 rounded-xl space-y-2">
                      <div className="text-xs text-indigo-300 font-bold font-sans flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Advisor Synthesis
                      </div>
                      <div className="text-[11px] text-slate-300 leading-relaxed font-sans prose prose-invert max-w-full">
                        <div className="whitespace-pre-line">{aiInsights}</div>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Anomaly / Business Outliers Dashboard (Card) */}
              <div className="lg:col-span-4 bg-gradient-to-b from-[#0c0926] to-[#060417] border border-indigo-950/60 rounded-2xl p-6 shadow-xl flex flex-col h-full">
                
                <div className="flex items-center justify-between border-b border-indigo-950/50 pb-4 mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-orange-400 animate-pulse" />
                    <h3 className="text-sm font-extrabold text-white font-sans">Business Anomalies & Risks</h3>
                  </div>
                  <span className="text-[10px] bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded font-bold font-mono">
                    {anomalies.length} Flagged
                  </span>
                </div>

                {/* Anomaly list wrapper */}
                <div className="flex-1 overflow-y-auto space-y-4 max-h-[420px]">
                  {anomalies.map(an => (
                    <div
                      key={an.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${an.severity === "CRITICAL" ? "bg-red-500/5 border-red-500/20 hover:bg-red-500/10" : "bg-orange-500/5 border-orange-500/20 hover:bg-orange-500/10"}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-bold font-mono uppercase tracking-widest px-2 py-0.5 rounded ${an.severity === "CRITICAL" ? "bg-red-500/15 text-red-300" : "bg-orange-500/15 text-orange-300"}`}>
                            {an.severity}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">{an.category}</span>
                        </div>
                        <h4 className="text-xs font-black text-white font-sans">{an.title}</h4>
                        <p className="text-[10px] text-slate-400 leading-normal">{an.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-indigo-950/40 pt-2 text-[9px] font-mono">
                        <span className="text-slate-500">Target: {an.entityType} ({an.affectedEntityId})</span>
                        <button
                          onClick={() => handleAcknowledgeAnomaly(an.id, an.title)}
                          className="px-2.5 py-1 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-600 hover:text-white transition duration-150 rounded"
                        >
                          Resolve Risk
                        </button>
                      </div>
                    </div>
                  ))}

                  {anomalies.length === 0 && (
                    <div className="text-center py-10 space-y-2">
                      <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-400 font-sans">Business Anomalies Resolved</p>
                      <p className="text-[10px] text-slate-500 leading-normal">All core sub-ledgers pass standard operational sanity evaluations.</p>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}


        {/* TAB 2: ENTERPRISE DATA LAKE EXPLORER */}
        {activeTab === "lake" && (
          <div className="space-y-6">
            
            {/* Context control bar */}
            <div className="bg-slate-900/60 border border-indigo-950/50 p-5 rounded-2xl flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-white font-sans">Corporate Data Lake Node Explorer</h3>
                <p className="text-xs text-slate-400">Aggregating decentralized sub-ledgers into a central graph database demonstrating cross-references.</p>
              </div>

              {/* Filters list */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search node title, id..."
                    className="w-56 px-3.5 py-1.5 bg-[#0b0821] border border-indigo-900/40 rounded-lg text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-600"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>

                <select
                  value={selectedGroupFilter}
                  onChange={(e) => setSelectedGroupFilter(e.target.value)}
                  className="bg-[#0b0821] border border-indigo-900/40 rounded-lg text-slate-200 text-xs px-3 py-1.5 focus:outline-none"
                >
                  <option value="ALL">Group Type: All</option>
                  <option value="HR">Human Resources</option>
                  <option value="SALES">Sales CRM</option>
                  <option value="PROCUREMENT">Procurement Matrix</option>
                  <option value="PRODUCTION">Production Hub</option>
                  <option value="CORPORATE">Organisational Units</option>
                </select>
              </div>
            </div>

            {/* Unified model graph representation visualizer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Connected node list (Visual representation) */}
              <div className="lg:col-span-8 bg-[#0b0821]/50 border border-indigo-950/60 rounded-2xl p-6 flex flex-col justify-between shadow-xl min-h-[480px]">
                
                <div className="flex justify-between items-center border-b border-indigo-950/50 pb-3 mb-4">
                  <div className="flex items-center gap-1.5 font-sans font-bold text-white text-xs uppercase tracking-wider">
                    <Layers3 className="w-4 h-4 text-indigo-400" />
                    Unified Enterprise Data Relationship Graph
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Active Model Mappings</span>
                </div>

                {loadingLake ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3">
                    <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                    <p className="text-xs text-slate-400 font-mono">Compiling relationship links...</p>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between relative bg-[#04030d] border border-indigo-950/40 rounded-xl p-4 overflow-hidden">
                    
                    {/* Visual relational tree structure mapping simulated node graph */}
                    <div className="flex-1 min-h-[300px] flex items-center justify-center relative">
                      <div className="absolute inset-0 bg-radial-grid opacity-15"></div>
                      
                      {/* Render filtered nodes clustered around departments */}
                      <div className="flex flex-wrap justify-center gap-4 max-w-2xl relative z-10 p-4">
                        {filteredNodes.slice(0, 24).map((node, i) => {
                          // Deterministic offset coordinates for line projections
                          const colorClass = 
                            node.group === "HR" ? "bg-amber-500/10 border-amber-500/50 text-amber-300" :
                            node.group === "Sales" ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-300" :
                            node.group === "Procurement" ? "bg-purple-500/10 border-purple-500/50 text-purple-300" :
                            node.group === "Production" ? "bg-pink-500/10 border-pink-500/50 text-pink-300" :
                            "bg-indigo-500/10 border-indigo-500/50 text-indigo-300";

                          return (
                            <div
                              key={node.id}
                              className={`px-3.5 py-1.5 rounded-xl border text-center font-sans tracking-tight shrink-0 transition hover:scale-105 duration-200 cursor-help ${colorClass}`}
                              title={`Model class: ${node.type} | Group: ${node.group}`}
                            >
                              <span className="text-[10px] block font-mono uppercase tracking-widest text-slate-500 leading-none">{node.type}</span>
                              <span className="text-xs font-bold block mt-0.5">{node.label}</span>
                            </div>
                          );
                        })}

                        {filteredNodes.length === 0 && (
                          <p className="text-xs text-slate-500 font-mono">No connected nodes match current search coordinates.</p>
                        )}
                      </div>

                    </div>

                    {/* Description metadata */}
                    <div className="bg-[#0b0821]/60 border-t border-indigo-950/40 p-3 rounded-lg flex flex-wrap gap-4 items-center justify-between text-[10px] font-mono text-slate-500 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/30 border border-emerald-400/40"></span>
                        <span>Sales CRM Nodes</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/30 border border-amber-400/40"></span>
                        <span>HR Employees</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500/30 border border-purple-400/40"></span>
                        <span>Logistics Sourcing</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-pink-500/30 border border-pink-400/40"></span>
                        <span>Production Materials</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500/30 border border-indigo-400/40"></span>
                        <span>Corporate Entities</span>
                      </div>
                    </div>

                  </div>
                )}

              </div>

              {/* Connected relations ledger */}
              <div className="lg:col-span-4 bg-[#0b0821]/50 border border-indigo-950/60 rounded-2xl p-6 shadow-xl flex flex-col h-full">
                
                <h3 className="text-sm font-extrabold text-white font-sans border-b border-indigo-950/50 pb-4 mb-4 shrink-0 uppercase tracking-widest text-indigo-400">
                  Data Relationship Mappings
                </h3>

                <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[400px]">
                  {lakeEdges.slice(0, 20).map((edge, idx) => (
                    <div key={idx} className="bg-slate-950/50 p-3 rounded-lg border border-indigo-950/40 text-[10px] font-mono leading-relaxed space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-slate-400">
                        <span>Source Class</span>
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Target Class</span>
                      </div>
                      <div className="flex justify-between items-center bg-indigo-950/20 px-2 py-1.5 rounded">
                        <span className="text-slate-300 font-bold">{edge.source.replace("emp-", "Staff:").replace("cust-", "Cust:").replace("vend-", "Vendor:").replace("prod-", "Product:").replace("dept-", "Dept:")}</span>
                        <strong className="text-indigo-400 tracking-wider text-[8px] uppercase">{edge.relation}</strong>
                        <span className="text-slate-300 font-bold">{edge.target.replace("emp-", "Staff:").replace("cust-", "Cust:").replace("vend-", "Vendor:").replace("prod-", "Product:").replace("dept-", "Dept:")}</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>
        )}


        {/* TAB 3: FORECASTING & PROJECTIONS ENGINE */}
        {activeTab === "forecast" && (
          <div className="space-y-6">
            
            {/* Predictive action card */}
            <div className="bg-slate-900/60 border border-indigo-950/50 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-white font-sans">SAP HANA Analytical Forecast & Extrapolations</h3>
                <p className="text-xs text-slate-400">Apply mathematical timeseries baseline estimators combined with generative AI advisory to forecast operational capacity requirements.</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={executeForecastEngine}
                  disabled={forecastLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-bold transition duration-150 text-xs font-sans disabled:opacity-50 flex items-center gap-2"
                >
                  {forecastLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Computing Algorithms...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Run AI Forecasting Engine
                    </>
                  )}
                </button>
              </div>
            </div>

            {forecastLoading ? (
              <div className="bg-[#0b0821]/40 rounded-2xl border border-indigo-950/50 py-24 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                <p className="text-xs text-slate-400 font-mono">Simulating financial sweeps and workforce attrition variables...</p>
              </div>
            ) : forecastData ? (
              <div className="space-y-6">
                
                {/* Metric toggle links */}
                <div className="flex gap-2">
                  {(["REVENUE", "STAFF", "INVENTORY", "YIELD"] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setForecastMetricType(type)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition border ${forecastMetricType === type ? "bg-indigo-950/80 text-white border-indigo-800" : "bg-[#0b0821] text-slate-400 border-transparent hover:text-white"}`}
                    >
                      {type === "REVENUE" && "Sales & Profit Projections"}
                      {type === "STAFF" && "Staff Headcount Projections (HCM)"}
                      {type === "INVENTORY" && "MRP Stock Value Forecast (MM)"}
                      {type === "YIELD" && "Machine Target Output Yield (PP)"}
                    </button>
                  ))}
                </div>

                {/* SVG Visual Trend Chart */}
                <div className="bg-slate-950 p-6 rounded-2xl border border-indigo-950/60 shadow-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-indigo-300 font-mono">Forecasting Extrapolation Chart</h4>
                    <span className="text-[10px] font-mono text-slate-500">Linear Slope Extraction</span>
                  </div>

                  <div className="h-56 w-full flex items-center justify-center relative">
                    {/* SVG graphics showing custom line path based on metric type */}
                    <svg viewBox="0 0 800 200" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2"/>
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0"/>
                        </linearGradient>
                      </defs>
                       <g className="text-slate-800" strokeWidth="0.5">
                        <line x1="0" y1="50" x2="800" y2="50" stroke="#1e1b4b" strokeDasharray="4" />
                        <line x1="0" y1="100" x2="800" y2="100" stroke="#1e1b4b" strokeDasharray="4" />
                        <line x1="0" y1="150" x2="800" y2="150" stroke="#1e1b4b" strokeDasharray="4" />
                      </g>

                      {/* Display lines */}
                      {forecastMetricType === "REVENUE" && (
                        <>
                          {/* Baseline and Forecast line path */}
                          <path
                            d="M 50,150 L 150,140 L 250,110 L 350,90 L 450,85 L 550,75 L 650,60 L 750,45"
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 50,150 L 150,140 L 250,110 L 350,90 L 450,85 L 550,75 L 650,60 L 750,45 L 750,200 L 50,200 Z"
                            fill="url(#chartGradient)"
                          />
                          {/* Circle indicators */}
                          <circle cx="50" cy="150" r="5" fill="#a5b4fc" />
                          <circle cx="350" cy="90" r="5" fill="#a5b4fc" />
                          <circle cx="750" cy="45" r="5" fill="#34d399" />
                          {/* Text markers */}
                          <text x="50" y="175" fill="#64748b" fontSize="10" fontFamily="monospace">Q1 2026</text>
                          <text x="350" y="115" fill="#64748b" fontSize="10" fontFamily="monospace">Q4 2026</text>
                          <text x="750" y="70" fill="#34d399" fontSize="10" fontFamily="monospace" textAnchor="end">Q2 22027 (EST)</text>
                        </>
                      )}

                      {/* Staff chart */}
                      {forecastMetricType === "STAFF" && (
                        <>
                          <path
                            d="M 50,140 L 150,145 L 250,135 L 350,130 L 450,120 L 550,110 L 650,90 L 750,80"
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="3"
                          />
                          <circle cx="50" cy="140" r="5" fill="#f59e0b" />
                          <circle cx="750" cy="80" r="5" fill="#f59e0b" />
                          <text x="50" y="165" fill="#64748b" fontSize="10" fontFamily="monospace">Jun 2026</text>
                          <text x="750" y="105" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">May 2027 (EST)</text>
                        </>
                      )}

                      {/* Stock chart */}
                      {forecastMetricType === "INVENTORY" && (
                        <>
                          <path
                            d="M 50,120 L 150,110 L 250,140 L 350,150 L 450,130 L 550,90 L 650,70 L 750,60"
                            fill="none"
                            stroke="#ec4899"
                            strokeWidth="3"
                          />
                          <circle cx="50" cy="120" r="5" fill="#ec4899" />
                          <circle cx="750" cy="60" r="5" fill="#ec4899" />
                          <text x="50" y="145" fill="#64748b" fontSize="10" fontFamily="monospace">Month 1</text>
                          <text x="750" y="85" fill="#ec4899" fontSize="10" fontFamily="monospace" textAnchor="end">Month 12 (EST)</text>
                        </>
                      )}

                      {/* Yield chart */}
                      {forecastMetricType === "YIELD" && (
                        <>
                          <path
                            d="M 50,90 L 150,85 L 250,82 L 350,80 L 450,75 L 550,70 L 650,68 L 750,60"
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="3"
                          />
                          <circle cx="50" cy="90" r="5" fill="#3b82f6" />
                          <circle cx="750" cy="60" r="5" fill="#3b82f6" />
                          <text x="50" y="115" fill="#64748b" fontSize="10" fontFamily="monospace">Base Yield</text>
                          <text x="750" y="85" fill="#3b82f6" fontSize="10" fontFamily="monospace" textAnchor="end">Capacity Target</text>
                        </>
                      )}
                    </svg>
                  </div>
                </div>

                {/* Compiled AI Report Card */}
                <div className="bg-gradient-to-b from-[#0c0926] to-[#060417] border border-indigo-950/60 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2 text-indigo-300 font-bold border-b border-indigo-950/50 pb-3">
                    <Brain className="w-5 h-5 text-indigo-400" />
                    AI Predictive Assessment Ledger Brief
                  </div>
                  <div className="text-xs text-slate-300 leading-normal prose prose-invert font-sans max-w-full">
                    <div className="whitespace-pre-line">{forecastData.aiForecastReport}</div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-[#0b0821]/40 rounded-2xl border border-indigo-950/50 py-16 text-center space-y-3">
                <LineChartIcon className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs font-bold text-slate-400 font-sans">No Extrapolations Run</p>
                <p className="text-[10px] text-slate-500 leading-normal">Click "Run AI Forecasting Engine" above to trigger math modeling and Gemini-driven predictive sweeps.</p>
              </div>
            )}

          </div>
        )}


        {/* TAB 4: CUSTOM DASHBOARD BUILDER */}
        {activeTab === "builder" && (
          <div className="space-y-6">
            
            {/* Control panel and saved layouts bar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Configurations Desk */}
              <div className="lg:col-span-4 bg-[#0b0821]/50 border border-indigo-950/65 rounded-2xl p-6 flex flex-col justify-between shadow-xl space-y-6">
                
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-white font-sans border-b border-indigo-950/50 pb-3 uppercase tracking-widest text-indigo-400">
                    Dashboard Designer Desk
                  </h3>

                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">Dashboard Blueprint Name</label>
                    <input
                      type="text"
                      value={dashboardName}
                      onChange={(e) => setDashboardName(e.target.value)}
                      placeholder="e.g. Master CFO Insights Desk"
                      className="w-full px-3 py-2 bg-[#050410] border border-indigo-950 rounded-lg text-xs focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  {/* Widget Editor Drawer */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-indigo-950/55 space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Add Custom Widget</h4>
                    
                    <div className="space-y-1.5">
                      <span className="text-[9px] text-slate-500 font-mono">Widget Title</span>
                      <input
                        type="text"
                        value={newWidgetTitle}
                        onChange={(e) => setNewWidgetTitle(e.target.value)}
                        placeholder="e.g. Daily Procurement Burn"
                        className="w-full px-3 py-1.5 bg-[#050410] border border-indigo-950 rounded text-[11px] focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <span className="text-[9px] text-slate-500 font-mono">Widget Style</span>
                        <select
                          value={newWidgetType}
                          onChange={(e: any) => setNewWidgetType(e.target.value)}
                          className="w-full bg-[#050410] border border-indigo-950 text-slate-300 rounded text-[11px] p-1 h-8 focus:outline-none"
                        >
                          <option value="COUNTER">Counter Box</option>
                          <option value="KPI">KPI Indicator</option>
                          <option value="BAR">Visual Scale</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] text-slate-500 font-mono">Telemetry Metric</span>
                        <select
                          value={newWidgetMetric}
                          onChange={(e: any) => setNewWidgetMetric(e.target.value)}
                          className="w-full bg-[#050410] border border-indigo-950 text-slate-300 rounded text-[11px] p-1 h-8 focus:outline-none"
                        >
                          <option value="REVENUE">Gross Rev (FICO)</option>
                          <option value="EXPENSES">Gross Exp (FICO)</option>
                          <option value="PROFIT">Net Margin</option>
                          <option value="HEADCOUNT">Headcount (HCM)</option>
                          <option value="YIELD">Line Yield % (PP)</option>
                          <option value="PO_TOTAL">Purchase Orders Count</option>
                          <option value="TWIN_CPU">Simulation CPU %</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleAddWidget}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-xs inline-flex items-center justify-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Widget Card
                    </button>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-indigo-950/45">
                  <button
                    onClick={saveCustomDashboard}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs inline-flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Save className="w-4 h-4" />
                    Save Layout Coordinates
                  </button>
                  {dashboardName && (
                    <button
                      onClick={() => {
                        setCurrentDashboard(null);
                        setDashboardName("");
                        setWidgets([]);
                        onAddNotification("Layout Cleared", "Cleared building workspace.", "info");
                      }}
                      className="w-full py-2 bg-indigo-950/30 text-indigo-300 hover:bg-indigo-950/50 rounded-lg text-xs font-bold transition inline-flex items-center justify-center gap-1"
                    >
                      Reset Workspace
                    </button>
                  )}
                </div>

              </div>

              {/* Working Canvas area */}
              <div className="lg:col-span-8 bg-[#0b0821]/50 border border-indigo-950/65 rounded-2xl p-6 flex flex-col justify-between shadow-xl min-h-[480px]">
                
                <div className="space-y-4 flex-1">
                  <div className="flex justify-between items-center border-b border-indigo-950/50 pb-3 mb-4 shrink-0">
                    <h3 className="text-base font-extrabold text-white font-sans flex items-center gap-1.5">
                      <Layers className="w-5 h-5 text-indigo-400" />
                      Dashboard Layout Working Canvas
                    </h3>
                    <span className="text-[10px] text-slate-500 font-mono">Drag / Configure elements</span>
                  </div>

                  {/* Widgets grid canvas */}
                  {widgets.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {widgets.map(w => (
                        <div key={w.id} className="bg-slate-950 p-4 rounded-xl border border-indigo-950/60 flex flex-col justify-between relative group hover:border-indigo-800 transition">
                          
                          <button
                            onClick={() => handleDeleteWidget(w.id)}
                            className="absolute top-2 right-2 p-1.5 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition"
                            title="Remove widget"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <div className="space-y-1">
                            <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase">{w.type} / {w.metric}</span>
                            <h4 className="text-xs font-black text-white font-sans">{w.title}</h4>
                          </div>

                          <div className="my-3 flex items-baseline">
                            <strong className="text-xl text-white font-sans tracking-tight font-black">{w.valueString}</strong>
                          </div>

                          {w.type === "BAR" && (
                            <div className="w-full bg-slate-900/60 h-2 rounded-full overflow-hidden shrink-0">
                              <div className="bg-indigo-500 h-full rounded-full" style={{ width: "74%" }}></div>
                            </div>
                          )}

                          <div className="border-t border-indigo-950/40 mt-2 pt-2 text-[9px] font-mono flex justify-between text-slate-500">
                            <span>SLA Status:</span>
                            <span className="text-emerald-400 font-bold uppercase">COMPLIANT</span>
                          </div>

                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-indigo-950/60 rounded-xl py-24 text-center space-y-3 max-w-md mx-auto my-10 flex flex-col justify-center items-center">
                      <HelpCircle className="w-8 h-8 text-indigo-950/80 animate-bounce" />
                      <p className="text-xs font-bold text-slate-400 font-sans">Designer Canvas is Empty</p>
                      <p className="text-[10px] text-slate-500 leading-normal max-w-xs">Define a title, metric type, and click "Add Widget Card" in the configurations desk to design custom layout dashboards.</p>
                    </div>
                  )}

                </div>

                {/* Local Custom Saved Dashboards Grid */}
                {dashboards.length > 0 && (
                  <div className="mt-8 border-t border-indigo-950/45 pt-6 shrink-0 space-y-3">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Saved Dashboard Blueprints</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {dashboards.map(dash => (
                        <div
                          key={dash.id}
                          className={`p-3 rounded-lg border flex flex-col justify-between gap-3 text-xs cursor-pointer transition ${currentDashboard?.id === dash.id ? "bg-indigo-500/10 border-indigo-500" : "bg-slate-950 hover:bg-[#0c0926] border-indigo-950"}`}
                          onClick={() => loadSavedDashboard(dash)}
                        >
                          <div>
                            <strong className="text-white block font-sans text-xs">{dash.name}</strong>
                            <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Shared Layout ({dash.widgets.length} elements)</span>
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                            <span>By: {dash.userName}</span>
                            <span>{new Date(dash.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}


        {/* TAB 5: REPORT CENTER & SPREADSHEET EXPORTS */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            
            {/* Compiler configuration bar */}
            <div className="bg-slate-900/60 border border-indigo-950/50 p-5 rounded-2xl flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-white font-sans">Global Analytical Reporting Desk</h3>
                <p className="text-xs text-slate-400">Compile formal operational reporting worksheets for corporate submission, auditing, and spreadsheet ingestion.</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={reportType}
                  onChange={(e: any) => setReportType(e.target.value)}
                  className="bg-[#0b0821] border border-indigo-900/40 rounded-lg text-slate-200 text-xs px-3 py-2 focus:outline-none"
                >
                  <option value="EXECUTIVE">Executive Summary Log</option>
                  <option value="FINANCE">Finance FICO ledger sheet</option>
                  <option value="PROCUREMENT">Procurement Materials ledger</option>
                  <option value="WORKFORCE">HCM Staff utilization records</option>
                  <option value="PRODUCTION">MRP Yield capacity logs</option>
                </select>

                <button
                  onClick={() => compileReportSuite(reportType)}
                  disabled={compiling}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs transition inline-flex items-center gap-1"
                >
                  {compiling ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Sweeping Ledger...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Compile Dataset
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Compiled statement representation */}
            {compiledReport ? (
              <div className="bg-gradient-to-b from-[#0c0926] to-[#060417] border border-indigo-950/60 rounded-2xl p-6 shadow-xl space-y-6">
                
                <div className="flex justify-between items-start border-b border-indigo-950/50 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20 font-bold">
                      Report Form Class: {compiledReport.docType}
                    </span>
                    <h3 className="text-base font-bold text-white font-sans">{compiledReport.title}</h3>
                    <p className="text-[10px] text-slate-500 font-mono">Compiled at: {new Date(compiledReport.compiledAt).toLocaleString()}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={triggerExportCSV}
                      className="px-3.5 py-1.5 bg-[#0e0a2d] border border-indigo-900/30 hover:border-indigo-700/50 text-indigo-300 hover:text-white rounded-lg font-bold text-xs transition inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Spreadsheet (CSV)
                    </button>
                    <button
                      onClick={() => setPrintModalOpen(true)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs transition inline-flex items-center gap-1.5 shadow"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Render Print Page
                    </button>
                  </div>
                </div>

                {/* Ledger summary table */}
                <div className="overflow-x-auto border border-indigo-950/50 rounded-xl bg-slate-950">
                  <table className="w-full text-left text-xs text-slate-300 border-collapse">
                    <thead className="bg-[#0c0a2a]/60 text-indigo-300 border-b border-indigo-950/60 uppercase tracking-widest text-[9px] font-bold">
                      <tr>
                        {Object.keys(compiledReport.rows[0] || {}).map((col, idx) => (
                          <th key={idx} className="p-3 text-center">{col.replace("_", " ")}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-950/40">
                      {compiledReport.rows.map((row: any, rIdx: number) => (
                        <tr key={rIdx} className="hover:bg-indigo-950/10 transition">
                          {Object.values(row).map((val: any, cIdx: number) => (
                            <td key={cIdx} className="p-3 text-center font-mono">
                              {typeof val === "number" ? val.toLocaleString() : String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            ) : (
              <div className="bg-[#0b0821]/40 rounded-2xl border border-indigo-950/50 py-16 text-center space-y-3">
                <FileSpreadsheet className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs font-bold text-slate-400 font-sans">No Compiled Database Sweeps</p>
                <p className="text-[10px] text-slate-500 leading-normal">Choose a ledger and click "Compile Dataset" above to run an operational sub-ledger sweep.</p>
              </div>
            )}

          </div>
        )}

      </div>

      {/* PRINT DIALOG PREVIEW OVERLAY MODAL */}
      {printModalOpen && compiledReport && (
        <div className="fixed inset-0 bg-[#04030a]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white text-[#1c1917] rounded-2xl w-full max-w-4xl p-8 flex flex-col justify-between max-h-[90vh] shadow-2xl relative">
            
            <button
              onClick={() => setPrintModalOpen(false)}
              className="absolute top-4 right-4 p-2 font-black text-slate-500 hover:text-slate-900 border border-slate-300 rounded hover:border-slate-500 text-sm transition"
            >
              × Close Print Screen
            </button>

            {/* Report Document Content (White paper style corporate template) */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-2">
              
              {/* Document Header */}
              <div className="border-b-2 border-slate-800 pb-4 flex justify-between items-end">
                <div>
                  <h1 className="text-lg font-black tracking-tight uppercase text-slate-900">Nexus One Corporate Operations Hub</h1>
                  <p className="text-xs text-slate-500">Autonomous ERP Management Ledger Index Suite</p>
                </div>
                <div className="text-right text-xs font-mono text-slate-500">
                  <p>Classification: CONFIDENTIAL</p>
                  <p>Date Mapped: {new Date(compiledReport.compiledAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Document Title */}
              <div className="space-y-1">
                <h2 className="text-xl font-bold font-serif text-slate-800">{compiledReport.title}</h2>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded font-mono font-bold tracking-wider uppercase">
                  WORM-Compliant Immutable Ledger Roll-Up (P9)
                </span>
              </div>

              {/* Print table */}
              <div className="border border-slate-300 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs bg-white text-slate-800 border-collapse">
                  <thead className="bg-slate-100 uppercase tracking-widest text-[9px] font-bold text-slate-700 border-b border-slate-300">
                    <tr>
                      {Object.keys(compiledReport.rows[0] || {}).map((col, idx) => (
                        <th key={idx} className="p-2.5 text-center">{col.replace("_", " ")}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {compiledReport.rows.map((row: any, rIdx: number) => (
                      <tr key={rIdx}>
                        {Object.values(row).map((val: any, cIdx: number) => (
                          <td key={cIdx} className="p-2.5 text-center font-mono text-[11px]">
                            {typeof val === "number" ? val.toLocaleString() : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-300 pt-4 text-[10px] leading-relaxed text-slate-500 text-center font-sans">
                <p>Digital Signature Auth Tag Code: <strong className="font-mono text-slate-700 uppercase">99f-7ac-d91-e40</strong></p>
                <p className="mt-1">© {new Date().getFullYear()} Nexus One Global Corp. All rights reserved. Registered on SAP HANA Intelligence Base.</p>
              </div>

            </div>

            {/* Print action bottom drawer */}
            <div className="mt-6 border-t border-slate-200 pt-4 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setPrintModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition"
              >
                Go Back
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                Print directly to PDF
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
