/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, SystemNotification, SystemActivity } from "./types";
import { canAccessModule } from "./accessControl";
import { ShieldAlert } from "lucide-react";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import FioriLaunchpad from "./components/FioriLaunchpad";
import CompanyMgmtModule from "./components/CompanyMgmtModule";
import FinanceModule from "./components/FinanceModule";
import SalesModule from "./components/SalesModule";
import ProcurementModule from "./components/ProcurementModule";
import InventoryModule from "./components/InventoryModule";
import HRModule from "./components/HRModule";
import ProductionWorkspace from "./components/ProductionWorkspace";
import AnalyticsModule from "./components/AnalyticsModule";
import DeveloperConsole from "./components/DeveloperConsole";
import AIBoardRoom from "./components/AIBoardRoom";
import OrgMemoryModule from "./components/OrgMemoryModule";
import NetworkGraphModule from "./components/NetworkGraphModule";
import DigitalTwinWorkspace from "./components/DigitalTwinWorkspace";
import CommandSearchWorkspace from "./components/CommandSearchWorkspace";
import RecoveryCenterWorkspace from "./components/RecoveryCenterWorkspace";
import HanaIntelligenceWorkspace from "./components/HanaIntelligenceWorkspace";
import StrategySimulatorWorkspace from "./components/StrategySimulatorWorkspace";
import AIOperationsCenter from "./components/AIOperationsCenter";
import AICopilotWorkspace from "./components/AICopilotWorkspace";
import GlobalCopilotPanel from "./components/GlobalCopilotPanel";
import { ErrorBoundary } from "./components/ErrorBoundary";
import SystemHealthCenter from "./components/SystemHealthCenter";
import WorkflowEngineWorkspace from "./components/WorkflowEngineWorkspace";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>("launchpad");
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [activities, setActivities] = useState<SystemActivity[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  // KPI states for Fiori Launchpad
  const [kpis, setKpis] = useState({
    totalRevenue: 3450000,
    totalExpenses: 1230000,
    netProfit: 2220000,
    employeeCount: 45,
    inventoryVal: 890000,
    dealsVal: 1540000,
    vendorsCount: 12
  });

  // Load user session on startup
  useEffect(() => {
    const savedUser = localStorage.getItem("nexus_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        setUser(parsed);
      } catch (err) {
        console.error("Corrupted local session node.");
      }
    }
  }, []);

  // Fetch telemetry (notifications + activities + KPIs)
  useEffect(() => {
    if (user) {
      fetchTelemetry();
      // Poll every 30 seconds for live updates
      const timer = setInterval(() => fetchTelemetry(), 30000);
      return () => clearInterval(timer);
    }
  }, [user]);

  // Global Fiori Search Live Query Effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&userId=${user?.id}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Global Fiori search index lookup failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, user]);

  const fetchTelemetry = async () => {
    try {
      const [notifRes, actRes, txRes, hrRes, invRes, dlRes, venRes] = await Promise.all([
        fetch("/api/notifications"),
        fetch("/api/activities"),
        fetch("/api/finance/transactions"),
        fetch("/api/hr/employees"),
        fetch("/api/inventory/items"),
        fetch("/api/sales/deals"),
        fetch("/api/procurement/vendors")
      ]);

      const [nData, aData, txData, hrData, invData, dlData, venData] = await Promise.all([
        notifRes.json(),
        actRes.json(),
        txRes.json(),
        hrRes.json(),
        invRes.json(),
        dlRes.json(),
        venRes.json()
      ]);

      setNotifications(nData);
      setActivities(aData);

      // Dynamically sum up metrics
      const totalRev = txData.filter((t: any) => t.type === "INCOME" && t.status === "APPROVED").reduce((acc: number, t: any) => acc + t.amount, 0);
      const totalExp = txData.filter((t: any) => t.type === "EXPENSE" && t.status === "APPROVED").reduce((acc: number, t: any) => acc + t.amount, 0);
      const activeHeads = hrData.filter((e: any) => e.status === "Active").length;
      const stockValue = invData.reduce((acc: number, i: any) => acc + (i.quantity * i.price), 0);
      const openDealsValue = dlData.filter((d: any) => d.stage !== "WON" && d.stage !== "LOST").reduce((acc: number, d: any) => acc + d.value, 0);

      setKpis({
        totalRevenue: totalRev || 3450000,
        totalExpenses: totalExp || 1230000,
        netProfit: (totalRev - totalExp) || 2220000,
        employeeCount: activeHeads || hrData.length || 45,
        inventoryVal: stockValue || 890000,
        dealsVal: openDealsValue || 1540000,
        vendorsCount: venData.length || 12
      });

    } catch (err) {
      console.error("Telemetry fetch exception: ", err);
    }
  };

  const handleLoginSuccess = (usr: User) => {
    setUser(usr);
    localStorage.setItem("nexus_user", JSON.stringify(usr));
    postSystemActivity("AUTH_SESSION_INIT", `Initiated secure session token under identity: ${usr.name}`);
    addNotification("Auth System", `Session logged in for ${usr.name}`, "SYSTEM");
  };

  const handleLogout = () => {
    if (user) {
      postSystemActivity("AUTH_SESSION_TERM", `Terminated active authorization token securely: ${user.name}`);
    }
    setUser(null);
    localStorage.removeItem("nexus_user");
  };

  const handleRoleChange = (newRole: any) => {
    if (!user) return;
    const updatedUser = { ...user, role: newRole };
    setUser(updatedUser);
    localStorage.setItem("nexus_user", JSON.stringify(updatedUser));
    postSystemActivity("ACCESS_CLEARANCE_MUTATION", `Access clearance level modified dynamically to: ${newRole}`);
    addNotification("Auth System", `Access clearance level modified dynamically to: ${newRole}`, "SYSTEM");
  };

  const addNotification = async (title: string, description: string, category: string) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, read: false })
      });
      if (res.ok) {
        fetchTelemetry();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const postSystemActivity = async (action: string, details: string) => {
    if (!user) return;
    try {
      await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          details,
          userName: user.name,
          date: new Date().toISOString()
        })
      });
      fetchTelemetry();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const foundIdx = notifications.findIndex(n => n.id === id);
      if (foundIdx === -1) return;
      
      const res = await fetch(`/api/notifications/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...notifications[foundIdx], read: true })
      });
      if (res.ok) {
        fetchTelemetry();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Switch tabs/views main renderer
  const renderTabContent = () => {
    if (!user) return null;

    // Direct mock crash trigger interception inside the isolated viewport
    const trigger = sessionStorage.getItem("nexus_crash_trigger");
    if (trigger && (trigger.toLowerCase() === activeTab.toLowerCase() || (activeTab === "ai-copilot" && trigger === "ai-copilot") || (activeTab === "boardroom" && trigger.includes("copilot")))) {
      sessionStorage.removeItem("nexus_crash_trigger"); // Disarm instantly to prevent terminal infinite loops
      throw new Error(`Synthetic fatal exception generated inside physical department [${activeTab.toUpperCase()}] to confirm global resilient shield containment.`);
    }

    // Intercept unauthorized module access
    if (!canAccessModule(user.role, activeTab)) {
      return (
        <div id="access-denied-viewport" className="flex flex-col items-center justify-center py-20 text-center font-sans max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-12 shadow-xl mt-6">
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-full mb-6 shrink-0 shadow-sm animate-pulse">
            <ShieldAlert className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Security Clearance Required</h2>
          <p className="text-slate-550 text-xs mt-3 leading-relaxed">
            Your current security clearance level (<span className="font-extrabold text-rose-600 uppercase tracking-wider">{user.role}</span>) is not authorized to navigate to coordinate region <span className="font-extrabold text-slate-700 font-mono bg-slate-100 px-2 py-1 rounded">"{activeTab}"</span>.
          </p>
          <p className="text-slate-400 text-[11px] mt-2">
            Required Clearances: SYS_CEO, CFO, or designated administrators within permission matrix coordinates.
          </p>
          <div className="mt-8">
            <button
              onClick={() => setActiveTab("launchpad")}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer transition-all active:scale-98"
            >
              Return to Launchpad
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case "launchpad":
        return (
          <FioriLaunchpad
            user={user}
            kpis={kpis}
            recentActivities={activities}
            onChangeTab={setActiveTab}
            onPostActivity={postSystemActivity}
          />
        );
      case "company-management":
        return (
          <CompanyMgmtModule
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "finance":
        return (
          <ErrorBoundary moduleName="Finance FICO">
            <FinanceModule
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "sales":
        return (
          <ErrorBoundary moduleName="Sales CRM">
            <SalesModule
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "procurement":
        return (
          <ErrorBoundary moduleName="Procurement Portal">
            <ProcurementModule
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "inventory":
        return (
          <ErrorBoundary moduleName="Supply Inventory">
            <InventoryModule
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "hr":
        return (
          <HRModule
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "production":
        return (
          <ErrorBoundary moduleName="Production Planning">
            <ProductionWorkspace
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "analytics":
        return (
          <ErrorBoundary moduleName="ERP Analytics">
            <AnalyticsModule
              user={user}
              onPostActivity={postSystemActivity}
            />
          </ErrorBoundary>
        );
      case "boardroom":
        return (
          <ErrorBoundary moduleName="AI Board Room">
            <AIBoardRoom
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "org-memory":
        return (
          <OrgMemoryModule
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "coding-graph":
        return (
          <NetworkGraphModule
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "digital-twin":
        return (
          <DigitalTwinWorkspace
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "command-search":
        return (
          <CommandSearchWorkspace
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "recovery-center":
        return (
          <RecoveryCenterWorkspace
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "system-health":
        return (
          <ErrorBoundary moduleName="System Health Center">
            <SystemHealthCenter
              user={user}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "workflow-engine":
        return (
          <ErrorBoundary moduleName="Enterprise Workflow Engine">
            <WorkflowEngineWorkspace
              user={user || { id: "usr-01", name: "System Operator", role: "Super Admin", email: "jdhruv425@gmail.com" }}
              onPostActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "hana-intelligence":
        return (
          <HanaIntelligenceWorkspace
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "strategy-simulator":
        return (
          <StrategySimulatorWorkspace
            user={user}
            onPostActivity={postSystemActivity}
            onAddNotification={addNotification}
          />
        );
      case "autonomous-operations":
        return (
          <AIOperationsCenter
            user={user}
            postSystemActivity={postSystemActivity}
            addNotification={addNotification}
          />
        );
      case "ai-copilot":
        return (
          <ErrorBoundary moduleName="AI Copilot">
            <AICopilotWorkspace
              user={user}
              postSystemActivity={postSystemActivity}
              onAddNotification={addNotification}
            />
          </ErrorBoundary>
        );
      case "developer-portal":
        return <DeveloperConsole />;
      default:
        return (
          <div className="text-center p-12 text-slate-500 font-mono">
            Unrecognized enterprise mapping coordinate tab.
          </div>
        );
    }
  };

  // Guest view
  if (!user) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] font-sans text-slate-900">
      
      {/* 1. Universal Layout Navigation */}
      <Sidebar
        user={user}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onLogout={handleLogout}
      />

      {/* 2. Primary Layout Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Header */}
        <Header
          user={user}
          onSearch={setSearchQuery}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onRoleChange={handleRoleChange}
        />

        {/* Dynamic viewport panel */}
        <main className="flex-1 overflow-y-auto px-6 py-6 bg-slate-50/65">
          {renderTabContent()}
        </main>
      </div>

      {/* Floating HUD Copilot Center */}
      <GlobalCopilotPanel
        onNavigateToTab={setActiveTab}
        onAddNotification={addNotification}
      />

      {/* Global Fiori Search Results Overlay Panel */}
      {searchQuery.trim() !== "" && (
        <div id="global-search-results-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            
            {/* Header of Search results */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-550 flex items-center justify-center text-white font-mono font-bold">
                  S/4
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Nexus Global Fiori Unified Index</h3>
                  <p className="text-[10px] text-slate-450 font-mono">Found live database matches for: "{searchQuery}"</p>
                </div>
              </div>
              <button
                id="close-search-overlay-btn"
                onClick={() => setSearchQuery("")}
                className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3.5 py-1.5 rounded-lg active:scale-95 transition-all select-none hover:cursor-pointer uppercase"
              >
                Close Search Index
              </button>
            </div>

            {/* Results sections */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isSearching ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-450 font-mono text-xs gap-3">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Searching Nexus index catalogs...</span>
                </div>
              ) : (
                (() => {
                  const items: { label: string; icon: string; records: any[]; tab: string; renderItem: (rec: any) => React.ReactNode }[] = [
                    {
                      label: "Enterprise Employees",
                      icon: "👥",
                      records: searchResults?.employees || [],
                      tab: "hr",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.name}</span>
                          <span className="text-slate-450 font-mono">{r.role} • {r.department} • <span className="font-semibold text-indigo-600">{r.status}</span></span>
                        </div>
                      )
                    },
                    {
                      label: "Finance Ledger & Invoices",
                      icon: "🧾",
                      records: searchResults?.transactions || [],
                      tab: "finance",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.description || `Invoice #${r.id}`}</span>
                          <span className="text-slate-450 font-mono">ID: {r.id} • Amt: <span className={r.type === "INCOME" ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>${r.amount.toLocaleString()}</span> • {r.status}</span>
                        </div>
                      )
                    },
                    {
                      label: "Supply Inventory Products",
                      icon: "📦",
                      records: searchResults?.products || [],
                      tab: "inventory",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.name}</span>
                          <span className="text-slate-450 font-mono">SKU: {r.sku} • Stock: <span className="font-bold">{r.quantity}</span> units • Price: ${r.price}</span>
                        </div>
                      )
                    },
                    {
                      label: "Procurement Certified Vendors",
                      icon: "🤝",
                      records: searchResults?.vendors || [],
                      tab: "procurement",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.name}</span>
                          <span className="text-slate-450 font-mono">{r.industry} • Contact: {r.contactEmail} • Rating: <span className="text-amber-600 font-bold">★ {r.rating}</span></span>
                        </div>
                      )
                    },
                    {
                      label: "Certified Customers (CRM)",
                      icon: "🏢",
                      records: searchResults?.customers || [],
                      tab: "sales",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.name}</span>
                          <span className="text-slate-450 font-mono">Industry: {r.industry} • Owner: {r.accountOwner || "N/A"} • Target Value: ${r.targetValue?.toLocaleString() || "N/A"}</span>
                        </div>
                      )
                    },
                    {
                      label: "Strategic Portfolio Projects",
                      icon: "⚡",
                      records: searchResults?.projects || [],
                      tab: "company-management",
                      renderItem: (r) => (
                        <div className="text-[11px]">
                          <span className="font-bold text-slate-700 block">{r.name}</span>
                          <span className="text-slate-450 font-mono">Budget: ${r.budget?.toLocaleString()} • Lead: {r.managerName || "System Executive"}</span>
                        </div>
                      )
                    },
                  ];

                  const hasAnyResults = items.some(cat => cat.records.length > 0);

                  if (!hasAnyResults) {
                    return (
                      <div className="flex flex-col items-center justify-center py-14 text-center">
                        <span className="text-3xl text-slate-350">🔍</span>
                        <h4 className="font-bold text-slate-700 mt-3 text-sm uppercase leading-none">No records matched search coordinates</h4>
                        <p className="text-slate-450 text-[11px] mt-1.5 leading-normal max-w-sm">
                          Adjust your query to evaluate alternative records indexed inside our live corporate database.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {items.map((cat, i) => {
                        if (cat.records.length === 0) return null;
                        return (
                          <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                            <div>
                              <div className="flex items-center gap-2 mb-3 border-b border-slate-200/60 pb-2">
                                <span className="text-lg leading-none">{cat.icon}</span>
                                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">{cat.label}</span>
                                <span className="ml-auto bg-indigo-50 border border-indigo-100 text-indigo-750 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded leading-none">
                                  {cat.records.length} matches
                                </span>
                              </div>
                              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                                {cat.records.slice(0, 5).map((rec: any, rIdx: number) => (
                                  <div key={rIdx} className="bg-white border border-slate-200/80 p-2.5 rounded-lg">
                                    {cat.renderItem(rec)}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="pt-3 border-t border-slate-200/50 mt-3 flex justify-end">
                              <button
                                onClick={() => {
                                  setActiveTab(cat.tab);
                                  setSearchQuery("");
                                }}
                                className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-md uppercase tracking-wider transition-colors active:scale-95 cursor-pointer flex items-center gap-1"
                              >
                                View in Module ➔
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 text-center font-mono text-[9px] text-slate-400">
              SECURE INDEX ENTIRE PLATFORM SEARCH • INTEGRITY VALIDATED COGNITIVE COUPLER
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
