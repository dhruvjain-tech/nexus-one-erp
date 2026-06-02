/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, SystemNotification, UserRole } from "../types";
import { Bell, Search, Clock, ShieldAlert, Cpu, CheckCircle, CircleAlert, Check, Shield } from "lucide-react";
import { normalizeRole } from "../accessControl";
import { ERPRole } from "../roles";

interface HeaderProps {
  user: User;
  onSearch: (query: string) => void;
  notifications: SystemNotification[];
  onMarkNotificationRead: (id: string) => void;
  onRoleChange?: (newRole: UserRole) => void;
}

export default function Header({ user, onSearch, notifications, onMarkNotificationRead, onRoleChange }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Realtime clock display
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadNotifs = notifications.filter((n) => !n.read);

  const getNotifIcon = (category: string) => {
    switch (category) {
      case "FINANCE": return <Clock className="w-3.5 h-3.5 text-emerald-400" />;
      case "PROCUREMENT": return <Bell className="w-3.5 h-3.5 text-blue-400" />;
      case "SALES": return <CircleAlert className="w-3.5 h-3.5 text-amber-500" />;
      default: return <Cpu className="w-3.5 h-3.5 text-violet-400" />;
    }
  };

  return (
    <header id="header-nav" className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between shrink-0 relative z-40 shadow-[0_2px_12px_rgba(15,23,42,0.02)]">
      {/* Left side: System Search & Status */}
      <div className="flex items-center gap-6">
        {/* Real-time System Status Indicator in Design HTML */}
        <div className="hidden md:flex items-center gap-4">
          <span className="text-xs text-slate-450 font-medium font-sans">SYS-NODE: US-EAST-1A</span>
          <div className="h-4 w-px bg-slate-200"></div>
          <span className="text-xs text-emerald-600 flex items-center gap-1.5 font-sans font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> AI-ENGINE ACTIVE
          </span>
        </div>

        {/* Global ERP Search with polished focus borders */}
        <div className="relative w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Global Fiori Search..."
            onChange={(e) => onSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-9 pr-4 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all font-sans"
          />
        </div>
      </div>

      {/* Right side: Tools */}
      <div className="flex items-center gap-4">
        {/* Dynamic UTC Server clock */}
        <div className="flex items-center gap-1.5 text-slate-650 font-sans text-xs font-semibold bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
          <Clock className="w-3.5 h-3.5 text-slate-450" />
          <span>{currentTime.toISOString().replace("T", " ").substring(0, 19)} UTC</span>
        </div>

        {/* Notification Center */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all hover:cursor-pointer relative shadow-sm"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs.length > 0 && (
              <span id="unread-notif-dot" className="absolute top-0 right-0 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white border-none shrink-0"></span>
            )}
          </button>

          {/* Expanded notifications panel (Drawer) */}
          {showNotifications && (
            <>
              {/* Back drop */}
              <div 
                className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-45 transition-opacity"
                onClick={() => setShowNotifications(false)}
              ></div>
              
              {/* Slide out drawer panel */}
              <div 
                id="notif-drawer" 
                className="fixed right-0 top-0 bottom-0 w-96 bg-white shadow-2xl flex flex-col z-50 animate-slide-in border-l border-slate-200 font-sans text-xs"
              >
                <div className="p-4 border-b border-slate-200 bg-slate-50/95 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">System Broadcast Drawer</h4>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tight">Active Transceiver queue</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-indigo-100 text-indigo-750 border border-indigo-200 px-2 py-0.5 rounded-full font-extrabold">{unreadNotifs.length} Unread</span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-700 bg-slate-200 hover:bg-slate-300 p-1.5 rounded-lg text-[10px] font-bold uppercase transition hover:cursor-pointer"
                    >
                      ✕ Close
                    </button>
                  </div>
                </div>

                {/* Notifications lists */}
                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-3 space-y-2">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-center space-y-2">
                      <span className="text-xl">📭</span>
                      <p className="font-bold text-slate-700">All feeds clear</p>
                      <p className="text-[10px] text-slate-400 max-w-xs">No active telemetry broadcast in standard transmission queue buffers.</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-3 rounded-lg border transition-all ${
                          notif.read 
                            ? "opacity-60 bg-white border-slate-100" 
                            : "bg-indigo-50/30 border-indigo-100/50 shadow-xs"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 p-1 bg-slate-50 border border-slate-105 rounded shadow-xs shrink-0">
                            {getNotifIcon(notif.category)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-1">
                              <p className="font-bold text-slate-800 truncate tracking-tight">{notif.title}</p>
                              <span className="text-[8px] bg-slate-100 text-slate-450 px-1 py-0.5 rounded uppercase font-bold text-right shrink-0">{notif.category}</span>
                            </div>
                            <p className="text-slate-550 text-[10px] mt-1 leading-relaxed font-sans font-medium">{notif.description}</p>
                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/60 text-[9px] text-slate-400 font-mono">
                              <span>S4-NOTIF-{notif.id?.substring(0, 4).toUpperCase()}</span>
                              {!notif.read && (
                                <button
                                  onClick={() => {
                                    onMarkNotificationRead(notif.id);
                                  }}
                                  className="bg-white hover:bg-slate-100 text-indigo-600 hover:text-indigo-500 px-2 py-0.5 rounded border border-slate-200 hover:cursor-pointer shadow-xs transition-colors font-sans font-extrabold flex items-center gap-1 uppercase text-[8px]"
                                >
                                  <Check className="w-2.5 h-2.5" /> MARK READ
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer of the Drawer */}
                <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-center font-mono text-[9px] text-slate-400 shrink-0">
                  MONITORED BY S/4 HANA ACTIVE INTEL COUPLER
                </div>
              </div>
            </>
          )}
        </div>

        {/* Centralized RBAC Switcher HUD */}
        <div className="flex items-center gap-3 border-l border-slate-200 pl-4 bg-slate-50/55 px-3 py-1.5 rounded-xl border border-slate-100">
          <div className="text-left font-sans">
            <p className="text-[9px] text-slate-400 font-extrabold uppercase shrink-0 leading-none tracking-widest">CLEARANCE CONTROL</p>
            <div className="flex items-center gap-2 mt-1">
              {/* Dynamic Role Badge */}
              <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-bold shadow-sm font-sans shrink-0 ${
                (() => {
                  const norm = normalizeRole(user.role);
                  if (norm === ERPRole.SYS_CEO) return "bg-rose-50 text-rose-700 border-rose-250";
                  if (norm === ERPRole.CFO) return "bg-indigo-50 text-indigo-700 border-indigo-200";
                  if (norm === ERPRole.ACCOUNTANT) return "bg-amber-50 text-amber-700 border-amber-200";
                  return "bg-slate-100 text-slate-700 border-slate-300";
                })()
              }`}>
                {normalizeRole(user.role)}
              </span>

              {/* Selector dropdown for mock user switching */}
              <select
                value={normalizeRole(user.role)}
                onChange={(e) => {
                  if (onRoleChange) {
                    onRoleChange(e.target.value as any);
                  }
                }}
                className="bg-white border border-slate-200 hover:border-indigo-400 font-sans text-xs font-semibold px-2 py-1 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:cursor-pointer transition-all shadow-sm"
              >
                <option value={ERPRole.SYS_CEO}>SYS_CEO (Full Access)</option>
                <option value={ERPRole.CFO}>CFO</option>
                <option value={ERPRole.ACCOUNTANT}>ACCOUNTANT</option>
                <option value={ERPRole.AUDITOR}>AUDITOR</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
