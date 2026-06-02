import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
  Maximize2,
  AlertTriangle,
  Users2,
  CheckCircle,
  Activity,
  ArrowRight,
  Bookmark,
  Share2,
  ChevronDown
} from "lucide-react";

interface GlobalCopilotPanelProps {
  onNavigateToTab: (tabId: string) => void;
  onAddNotification: (title: string, description: string, category: string) => Promise<void>;
}

export default function GlobalCopilotPanel({
  onNavigateToTab,
  onAddNotification
}: GlobalCopilotPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [telemetry, setTelemetry] = useState<any>(null);

  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      initializeFloatingSession();
      fetchTelemetrySummary();
    }
  }, [isOpen]);

  useEffect(() => {
    if (listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const initializeFloatingSession = async () => {
    try {
      // Find list
      const res = await fetch("/api/copilot/conversations");
      if (res.ok) {
        const list = await res.json();
        // Check if a quick floating thread already exists
        let quickChat = list.find((c: any) => c.title.includes("Quick HUD Copilot"));
        if (!quickChat) {
          // Create new HUD session
          const createRes = await fetch("/api/copilot/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: "Quick HUD Copilot Session",
              department: "Quick HUD Overlay",
              messages: [
                { sender: "assistant", text: "Welcome to your quick Nexus HUD copilot. Ask me anything about accounts receivable, backlog approvals, stock outages, or shopfloor schedules directly from your screen.", timestamp: new Date().toISOString() }
              ]
            })
          });
          if (createRes.ok) {
            quickChat = await createRes.json();
          }
        }
        setSession(quickChat);
        setMessages(quickChat?.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTelemetrySummary = async () => {
    try {
      const res = await fetch("/api/autonomous/analytics");
      if (res.ok) {
        const stats = await res.json();
        setTelemetry(stats);
      }
    } catch (err) {
      console.warn("Could not load autonomous telemetry", err);
    }
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textStr = textOverride || inputText;
    if (!textStr.trim() || !session) return;

    if (!textOverride) setInputText("");
    setLoading(true);

    const userMsg = { sender: "user", text: textStr, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    try {
      const res = await fetch(`/api/copilot/conversations/${session.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textStr,
          mode: "standard"
        })
      });
      if (res.ok) {
        const updatedSession = await res.json();
        setSession(updatedSession);
        setMessages(updatedSession.messages || []);
        
        // Auto-refresh the system telemetry variables if status might have changed
        if (textStr.toLowerCase().includes("create")) {
          await onAddNotification("HUD Mutation Executed", `AI Copilot registered enterprise changes.`, "COPILOT");
          fetchTelemetrySummary();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const jumpToMainWorkspace = () => {
    setIsOpen(false);
    onNavigateToTab("ai-copilot");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none font-sans">
      
      {/* 1. EXPANDABLE COPILOT PANEL (DRAWER overlay) */}
      {isOpen && (
        <div className="w-[380px] sm:w-[410px] h-[550px] bg-[#070613] border border-indigo-950 rounded-2xl shadow-2xl flex flex-col pointer-events-auto overflow-hidden mr-1 mb-3 bg-gradient-to-tr from-[#070613] to-[#0d0a27]">
          
          {/* Panel Header */}
          <div className="bg-[#0b0a23]/80 p-3.5 border-b border-indigo-950 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Bot className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-black text-white">Central HUD Copilot</h4>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                  <span className="text-[8px] text-slate-400 font-mono tracking-wider">ENTERPRISE CORE LINKED</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={jumpToMainWorkspace}
                className="p-1.5 rounded-lg hover:bg-white/[0.03] text-indigo-400 hover:text-white transition-all cursor-pointer"
                title="Open Core Chat Workspace"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/[0.03] text-slate-500 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Quick HUD Telemetry Indicators */}
          {telemetry && (
            <div className="grid grid-cols-3 gap-1 bg-black/45 px-3 py-1.5 border-b border-indigo-950/40 text-center">
              <div className="p-1">
                <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-bold font-mono">AR Alarms</span>
                <span className="text-xs font-bold text-red-400">12 Active</span>
              </div>
              <div className="p-1 border-x border-indigo-950/40">
                <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-bold font-mono">Stock Exception</span>
                <span className="text-xs font-bold text-amber-400">3 Low SKU</span>
              </div>
              <div className="p-1">
                <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-bold font-mono">Sourced Rules</span>
                <span className="text-xs font-bold text-teal-400">{telemetry.activeRulesCount || 5} Watchdogs</span>
              </div>
            </div>
          )}

          {/* Messages viewport */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m: any, idx: number) => {
              const isUser = m.sender === "user";
              return (
                <div key={idx} className={`flex gap-2.5 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                  <div className={`w-6.5 h-6.5 rounded bg-indigo-950 border border-indigo-500/10 flex items-center justify-center shrink-0 text-slate-300 font-bold text-[9px]`}>
                    {isUser ? <Users2 className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                  </div>

                  <div className={`p-2.5 rounded-xl border text-[11px] leading-relaxed font-sans shadow ${
                    isUser
                      ? "bg-indigo-600/15 border-indigo-500/20 text-slate-100 font-semibold"
                      : "bg-[#0b0a23]/30 border-indigo-950/40 text-slate-200"
                  }`}>
                    
                    {/* Render headers and tables inside the mini HUD overlay drawer cleanly */}
                    <div className="markdown-mini whitespace-pre-wrap text-left">
                      {m.text.split("\n\n").map((chunk: string, cIdx: number) => {
                        if (chunk.startsWith("###")) {
                          return <div key={cIdx} className="text-xs font-bold text-white mt-2 mb-1 first:mt-0 font-sans">{chunk.replace("###", "").trim()}</div>;
                        }
                        if (chunk.startsWith("####")) {
                          return <div key={cIdx} className="text-[10px] font-extrabold text-indigo-400 mt-2 mb-0.5 uppercase tracking-wider font-mono">{chunk.replace("####", "").trim()}</div>;
                        }
                        if (chunk.includes("|") && chunk.split("\n").length > 1) {
                          const rows = chunk.split("\n").filter(r => r.trim() && !r.includes("---"));
                          return (
                            <div key={cIdx} className="overflow-x-auto my-2 border border-indigo-950 text-[9px] rounded bg-black/40">
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="border-b border-indigo-950/50 bg-[#0c0a22] text-indigo-400 font-bold p-1">
                                    {rows[0].split("|").filter((_, cellIdx) => cellIdx > 0 && cellIdx < rows[0].split("|").length - 1).map((cell, cellIdx) => (
                                      <th key={cellIdx} className="p-1">{cell.trim()}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {rows.slice(1, 4).map((row, rIdx) => ( // limit to 3 items in floating panel HUD to look amazing
                                    <tr key={rIdx} className="border-b border-indigo-950/20 text-slate-300">
                                      {row.split("|").filter((_, cellIdx) => cellIdx > 0 && cellIdx < row.split("|").length - 1).map((cell, cellIdx) => (
                                        <td key={cellIdx} className="p-1 font-mono">{cell.trim().slice(0, 15)}</td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        }
                        return <div key={cIdx} className="mb-1">{chunk}</div>;
                      })}
                    </div>

                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex gap-2.5 mr-auto">
                <div className="w-6.5 h-6.5 rounded bg-indigo-950 border border-indigo-500/10 flex items-center justify-center shrink-0 text-slate-300">
                  <Bot className="w-3 h-3 animate-spin" />
                </div>
                <div className="p-2.5 rounded-xl border bg-[#0b0a23]/30 border-indigo-950/40 text-[10px] text-slate-400 animate-pulse font-mono">
                  Querving ledger indexes...
                </div>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Click Badges in hud */}
          <div className="px-3.5 py-2 border-t border-indigo-950/30 bg-black/30 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none sr-only sm:not-sr-only">
            <span className="text-[8px] font-bold text-indigo-400 uppercase font-mono">Try:</span>
            <button
              onClick={() => handleSendMessage("Show overdue invoices")}
              className="px-2 py-0.5 rounded bg-[#0b0a23] hover:bg-indigo-950 text-slate-300 text-[9px] font-bold border border-indigo-950 transition-colors"
            >
              Overdue Invoices
            </button>
            <button
              onClick={() => handleSendMessage("Show company health")}
              className="px-2 py-0.5 rounded bg-[#0b0a23] hover:bg-indigo-950 text-slate-300 text-[9px] font-bold border border-indigo-950 transition-colors"
            >
              Company Health
            </button>
            <button
              onClick={() => handleSendMessage("Show pending approvals")}
              className="px-2 py-0.5 rounded bg-[#0b0a23] hover:bg-indigo-950 text-slate-300 text-[9px] font-bold border border-indigo-950 transition-colors"
            >
              Backlog Approvals
            </button>
          </div>

          {/* Message form input */}
          <div className="p-3 border-t border-indigo-950 bg-[#070613]/90">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Ask HUD Copilot..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage();
                }}
                className="flex-1 bg-black/40 border border-indigo-950/40 text-white py-1.5 px-3 rounded-lg text-[11px] focus:outline-none focus:border-indigo-600"
              />
              <button
                onClick={() => handleSendMessage()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 rounded-lg transition-all active:scale-95 cursor-pointer"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* 2. PERSISTENT SYSTEM FLOATING COPILOT TRIGGER BUTTON */}
      <button
        id="hud-copilot-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto h-12 w-12 rounded-full bg-gradient-to-tr from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 hover:cursor-pointer text-white flex items-center justify-center shadow-xl shadow-indigo-600/30 transition-all hover:scale-110 active:scale-95 border border-indigo-500/20"
        title="Invoke Enterprise AI Copilot Central System"
      >
        {isOpen ? (
          <ChevronDown className="w-5 h-5 animate-bounce-slow" />
        ) : (
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-1.5 flex h-2.5 w-2.5 leading-none">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
        )}
      </button>

    </div>
  );
}
