/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { User, UserRole } from "../types";
import { canAccessModule } from "../accessControl";
import {
  LayoutGrid,
  Building2,
  Coins,
  ShieldCheck,
  TrendingUp,
  Inbox,
  Package,
  Users2,
  BarChart3,
  Terminal,
  LogOut,
  AppWindow,
  Zap,
  Sparkles,
  Workflow,
  History,
  Network,
  Activity,
  Search,
  Command,
  Database,
  Sliders,
  Bot,
  HeartPulse
} from "lucide-react";

interface SidebarProps {
  user: User;
  activeTab: string;
  onChangeTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, activeTab, onChangeTab, onLogout }: SidebarProps) {
  // Navigation phases grouping modules cleanly
  const phases = [
    {
      name: "Phase 1 – Core Operations",
      items: [
        { id: "launchpad", label: "Fiori Launchpad", icon: LayoutGrid, roles: [] },
        { id: "company-management", label: "Company Registry", icon: Building2, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.COO] },
        { id: "command-search", label: "Enterprise Command & Search", icon: Command, roles: [] },
      ],
    },
    {
      name: "Phase 2 – Finance & Commercial",
      items: [
        { id: "finance", label: "Finance FICO", icon: Coins, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.CFO, UserRole.FINANCE_MANAGER] },
        { id: "sales", label: "Sales CRM", icon: TrendingUp, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.COO, UserRole.SALES_MANAGER] },
        { id: "procurement", label: "Procurement Portal", icon: Inbox, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.CFO, UserRole.COO, UserRole.INVENTORY_MANAGER] },
      ],
    },
    {
      name: "Phase 3 – Supply Chain & Manufacturing",
      items: [
        { id: "inventory", label: "Supply Inventory", icon: Package, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.COO, UserRole.INVENTORY_MANAGER] },
        { id: "production", label: "Production Planning", icon: Workflow, roles: [] },
      ],
    },
    {
      name: "Phase 4 – Human Capital",
      items: [
        { id: "hr", label: "Human Resources", icon: Users2, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.COO, UserRole.HR_MANAGER] },
      ],
    },
    {
      name: "Phase 5 – Intelligence & Governance",
      items: [
        { id: "boardroom", label: "AI Boardroom", icon: Sparkles, roles: [] },
        { id: "hana-intelligence", label: "HANA Intelligence", icon: Database, roles: [] },
        { id: "strategy-simulator", label: "Strategy Simulator", icon: Sliders, roles: [] },
        { id: "coding-graph", label: "Knowledge Graph", icon: Network, roles: [] },
        { id: "org-memory", label: "Organizational Memory", icon: History, roles: [] },
      ],
    },
    {
      name: "Phase 6 – Enterprise Control Center",
      items: [
        { id: "ai-copilot", label: "AI Copilot Workspace", icon: Bot, roles: [] },
        { id: "autonomous-operations", label: "Autonomous Operations", icon: Zap, roles: [] },
        { id: "digital-twin", label: "Enterprise Digital Twin", icon: Activity, roles: [] },
        { id: "recovery-center", label: "Data Recovery & Audit", icon: ShieldCheck, roles: [] },
        { id: "workflow-engine", label: "Enterprise Workflow Engine", icon: Workflow, roles: [] },
        { id: "system-health", label: "System Health Center", icon: HeartPulse, roles: [] },
        { id: "analytics", label: "Analytics PowerBI", icon: BarChart3, roles: [UserRole.SUPER_ADMIN, UserRole.CEO, UserRole.CFO, UserRole.COO, UserRole.CTO, UserRole.FINANCE_MANAGER, UserRole.SALES_MANAGER] },
        { id: "developer-portal", label: "Developer Portal", icon: Terminal, roles: [] },
      ],
    },
  ];

  // Helper to filter routes by user role using centralized accessControl
  const renderedPhases = phases.map((phase) => {
    const allowedItems = phase.items.filter((item) => canAccessModule(user.role, item.id));
    return {
      ...phase,
      items: allowedItems,
    };
  }).filter((phase) => phase.items.length > 0);

  return (
    <aside id="sidebar-nav" className="w-64 shrink-0 bg-gradient-to-b from-[#0c0a22] via-[#070613] to-[#040409] border-r border-indigo-950/40 flex flex-col h-full text-slate-100">
      {/* Brand */}
      <div className="p-6 border-b border-indigo-950/40 flex flex-col gap-1.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center font-extrabold text-white font-sans text-sm shadow-md shadow-indigo-500/10">N1</div>
          <h1 className="text-xl font-bold tracking-tight text-white font-sans">NEXUS ONE</h1>
        </div>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-none font-sans font-bold">Autonomous Enterprise OS</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {renderedPhases.map((phase) => (
          <div key={phase.name} className="space-y-1.5">
            <div className="px-3 text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-sans opacity-95">
              {phase.name}
            </div>
            <div className="space-y-0.5">
              {phase.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onChangeTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold font-sans text-left transition-all hover:cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/10 font-bold"
                        : "text-slate-400 border border-transparent hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Quick Actions trigger section */}
      <div className="px-4 pb-4">
        <button
          onClick={() => onChangeTab("analytics")}
          className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-650 hover:to-blue-650 text-white py-2.5 px-4 font-bold text-xs rounded-xl text-center shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all active:scale-98 hover:cursor-pointer pb-2.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Quick AI Analytics</span>
        </button>
      </div>

      {/* User Section bottom */}
      <div className="p-4 border-t border-indigo-950/40 bg-black/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-indigo-950/60 border border-indigo-500/20 flex items-center justify-center text-xs font-semibold text-slate-200 font-mono">
            {user.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-200 truncate leading-tight font-sans">{user.name}</p>
            <p className="text-[10px] text-slate-500 truncate mt-0.5 leading-none font-sans font-semibold">{user.role}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-sans font-semibold text-red-400 hover:bg-red-950/15 hover:text-red-300 transition-colors text-left hover:cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0 text-red-500" />
          <span>Exit Ledger</span>
        </button>
      </div>
    </aside>
  );
}
