import React, { useState, useEffect, useRef } from "react";
import { User } from "../types";
import {
  Bot,
  Send,
  Sparkles,
  History,
  Trash2,
  Bookmark,
  Share2,
  Search,
  Plus,
  Compass,
  ArrowRight,
  TrendingUp,
  Sliders,
  Users2,
  Package,
  Activity,
  Award,
  BookOpen,
  Volume2,
  Mic,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  AlertTriangle,
  FileText,
  Workflow,
  CheckCircle,
  HelpCircle,
  BarChart,
  ShieldCheck,
  Zap,
  Info
} from "lucide-react";

interface AICopilotWorkspaceProps {
  user: User;
  postSystemActivity: (action: string, details: string) => Promise<void>;
  onAddNotification: (title: string, description: string, category: string) => Promise<void>;
}

export default function AICopilotWorkspace({
  user,
  postSystemActivity,
  onAddNotification
}: AICopilotWorkspaceProps) {
  // Navigation tabs inside Chat Workspace
  const [activeTab, setActiveTab] = useState<"chat" | "analytics" | "action-center">("chat");

  // Chat sessions state
  const [conversations, setConversations] = useState<any[]>([]);
  const [currentConvo, setCurrentConvo] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [convoFilter, setConvoFilter] = useState<"all" | "saved" | "shared">("all");

  // Mode/Persona Selection
  const [copilotMode, setCopilotMode] = useState<"standard" | "CEO" | "CFO" | "COO" | "CHRO" | "memory">("standard");
  const [enableGraphReasoning, setEnableGraphReasoning] = useState(true);
  const [voiceSynthesizing, setVoiceSynthesizing] = useState(false);
  const [micActive, setMicActive] = useState(false);

  // Analytics Cached State
  const [analytics, setAnalytics] = useState<any>({
    totalQueries: 184,
    aiAccuracy: 98.7,
    systemSatisfaction: 4.9,
    acceptanceRate: 95.8,
    popularQueries: [],
    usageHistory: []
  });

  // Action Center list
  const [riskAlerts, setRiskAlerts] = useState<any[]>([
    { id: "r1", label: "Accounts Receivable Vulnerability", desc: "Overdue Customer (AR) Invoices stand at ₹1.7M.", severity: "HIGH", code: "FICO" },
    { id: "r2", label: "Critical Stock Leakage Exception", desc: "Sourcing stock parameters for microchip SKUs have fallen below 9K.", severity: "HIGH", code: "MM" },
    { id: "r3", label: "Operation Scheduling Friction", desc: "Bangalore work center thermal threshold reached 78%. Recommended cool rotations block.", severity: "MEDIUM", code: "PP" }
  ]);

  const messageEndRef = useRef<HTMLDivElement>(null);

  // Suggested Prompts list for Command Center
  const commandCenterPrompts = [
    { title: "Query accounts payaways", query: "Show overdue invoices", tag: "FICO" },
    { title: "List approvals board", query: "Show pending approvals", tag: "CEO" },
    { title: "Audit deficit SKU lines", query: "Show inventory shortages", tag: "MM" },
    { title: "Evaluate strategic yields", query: "Predict next quarter revenue", tag: "FICO" },
    { title: "Show operational health", query: "Show company health", tag: "General" },
    { title: "Formulate strategic memo", query: "Generate executive report", tag: "Analyst" }
  ];

  // System Actions / Mutations list
  const mutationCommands = [
    { title: "Initialize Project Node", query: "Create project Nexus Core Cloud Integration", desc: "Add strategic project", icon: Workflow },
    { title: "Onboard Vendor Profile", query: "Create vendor SAP-SE Digital Consulting", desc: "Onboard vendor identity", icon: Bot },
    { title: "Buffer Sourcing PO", query: "Create purchase order Bangalore stock feed line", desc: "Draft SAP value voucher", icon: Package }
  ];

  useEffect(() => {
    fetchConversations();
    fetchCopilotAnalytics();
  }, []);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentConvo?.messages]);

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/copilot/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data || []);
        if (data && data.length > 0 && !currentConvo) {
          setCurrentConvo(data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load Copilot conversations", err);
    }
  };

  const fetchCopilotAnalytics = async () => {
    try {
      const res = await fetch("/api/copilot/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error("Failed to load Copilot stats", err);
    }
  };

  const handleStartNewChat = async () => {
    try {
      const title = `Investigation #${Date.now().toString().slice(-4)}`;
      const res = await fetch("/api/copilot/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          department: user.role === "CEO" ? "Strategic Boardroom" : "General Operations",
          messages: []
        })
      });
      if (res.ok) {
        const newChatOnboarded = await res.json();
        setConversations(prev => [newChatOnboarded, ...prev]);
        setCurrentConvo(newChatOnboarded);
        await postSystemActivity("COPILOT_START_CHAT", `Onboarded new AI Copilot thread: ${title}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectConversation = (chatId: string) => {
    const convo = conversations.find(c => c.id === chatId);
    if (convo) {
      setCurrentConvo(convo);
    }
  };

  const handleDeleteConversation = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/copilot/conversations/${chatId}`, { method: "DELETE" });
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== chatId));
        if (currentConvo?.id === chatId) {
          setCurrentConvo(null);
        }
        await postSystemActivity("COPILOT_DELETE", `Purged chat history node: ${chatId}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleProperty = async (chatId: string, property: "isSaved" | "isShared", event: React.MouseEvent) => {
    event.stopPropagation();
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    const updatedVal = !chat[property];
    try {
      const res = await fetch(`/api/copilot/conversations/${chatId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [property]: updatedVal })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === chatId ? { ...c, [property]: updatedVal } : c));
        if (currentConvo?.id === chatId) {
          setCurrentConvo(prev => prev ? { ...prev, [property]: updatedVal } : null);
        }
        const label = property === "isSaved" ? "Saved" : "Shared";
        await onAddNotification(`Thread Updated`, `Conversation successfully marked as ${label}.`, "COPILOT");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const promptText = textToSend || messageText;
    if (!promptText.trim() || !currentConvo) return;

    setLoading(true);
    if (!textToSend) {
      setMessageText("");
    }

    try {
      const res = await fetch(`/api/copilot/conversations/${currentConvo.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: promptText,
          mode: copilotMode,
          graphReasoning: enableGraphReasoning
        })
      });

      if (res.ok) {
        const updatedChat = await res.json();
        // Update both local caches
        setConversations(prev => prev.map(c => c.id === currentConvo.id ? updatedChat : c));
        setCurrentConvo(updatedChat);

        // Fetch refreshed analytics
        await fetchCopilotAnalytics();

        // Specific mutation feedbacks
        if (promptText.toLowerCase().includes("create")) {
          await onAddNotification("Action Created", `Dynamics mutation executed for: ${promptText}`, "COPILOT");
        }
      }
    } catch (err) {
      console.error("Transmission breakdown under AI Copilot payload client", err);
    } finally {
      setLoading(false);
    }
  };

  // Feedback logging (Thumbs rating)
  const handleLogFeedback = async (query: string, response: string, rating: "UP" | "DOWN") => {
    try {
      const res = await fetch("/api/copilot/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, response, rating, comments: "Interface Quick Rate Audit" })
      });
      if (res.ok) {
        await fetchCopilotAnalytics();
        await onAddNotification("AI Verified", `Enterprise feedback logged to neural training core.`, "COPILOT");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Text-To-Speech simulation for Voice Assistant Mode
  const handleVoiceTrigger = () => {
    if (voiceSynthesizing) {
      setVoiceSynthesizing(false);
      window.speechSynthesis?.cancel();
    } else {
      const lastMessage = currentConvo?.messages?.filter((m: any) => m.sender === "assistant").slice(-1)[0];
      if (lastMessage) {
        setVoiceSynthesizing(true);
        const utterance = new SpeechSynthesisUtterance(lastMessage.text.replace(/[#*|]/g, ""));
        utterance.onend = () => setVoiceSynthesizing(false);
        window.speechSynthesis?.speak(utterance);
      }
    }
  };

  const handleMicTrigger = () => {
    if (micActive) {
      setMicActive(false);
    } else {
      setMicActive(true);
      // Simulate speech detection
      setTimeout(() => {
        setMicActive(false);
        setMessageText("Show outstanding enterprise risks and check overview company health");
      }, 3000);
    }
  };

  // Filter Conversations by Search or tab type
  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.messages?.some((m: any) => m.text?.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;

    if (convoFilter === "saved") return c.isSaved;
    if (convoFilter === "shared") return c.isShared;
    return true;
  });

  return (
    <div id="ai-copilot-workspace" className="flex-1 flex flex-col h-full bg-[#080718] text-slate-100 font-sans">
      
      {/* Banner / Header */}
      <div className="bg-[#0b0a23]/60 border-b border-indigo-950/40 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span className="text-xs font-semibold text-indigo-400 tracking-wider uppercase font-mono">Phase 12 Central System</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Enterprise AI Copilot</h2>
          <p className="text-xs text-slate-400 leading-snug">Unified intelligence operating system linking SAP FICO treasury, MM warehousing, SD sales, and HRM pipelines.</p>
        </div>

        {/* View Switches */}
        <div className="flex bg-black/40 border border-indigo-950/40 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("chat")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "chat" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Intelligence Chat
          </button>
          
          <button
            onClick={() => setActiveTab("action-center")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "action-center" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Risk Action Center
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "analytics" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Copilot Analytics
          </button>
        </div>
      </div>

      {/* RENDER CHAT WORKSPACE & SIDEBARS */}
      {activeTab === "chat" && (
        <div className="flex-1 flex overflow-hidden min-h-0">
          
          {/* Chat thread left menu */}
          <div className="w-80 border-r border-indigo-950/40 bg-[#070613]/90 flex flex-col shrink-0 hidden lg:flex">
            
            <div className="p-4 space-y-3.5 border-b border-indigo-950/35">
              <button
                onClick={handleStartNewChat}
                className="w-full bg-indigo-600 hover:bg-indigo-700 hover:cursor-pointer text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-98 shadow-lg shadow-indigo-600/10"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Intelligence Thread</span>
              </button>

              {/* Thread filter and search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search conversation text..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/40 border border-indigo-950/50 text-slate-200 pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-600"
                />
              </div>

              {/* Mini pill switches */}
              <div className="grid grid-cols-3 gap-1 bg-black/35 p-1 rounded-lg text-[10px]">
                <button
                  onClick={() => setConvoFilter("all")}
                  className={`py-1 rounded font-bold transition-all uppercase ${convoFilter === "all" ? "bg-indigo-950 text-indigo-400 font-extrabold" : "text-slate-400"}`}
                >
                  All
                </button>
                <button
                  onClick={() => setConvoFilter("saved")}
                  className={`py-1 rounded font-bold transition-all uppercase ${convoFilter === "saved" ? "bg-indigo-950 text-indigo-400 font-extrabold" : "text-slate-400"}`}
                >
                  Saved
                </button>
                <button
                  onClick={() => setConvoFilter("shared")}
                  className={`py-1 rounded font-bold transition-all uppercase ${convoFilter === "shared" ? "bg-indigo-950 text-indigo-400 font-extrabold" : "text-slate-400"}`}
                >
                  Shared
                </button>
              </div>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 select-none">
              {filteredConversations.length === 0 ? (
                <div className="text-center py-10">
                  <Compass className="w-6 h-6 text-indigo-500/20 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No matching history threads.</p>
                </div>
              ) : (
                filteredConversations.map((chat) => {
                  const isActive = currentConvo?.id === chat.id;
                  const lastText = chat.messages?.[chat.messages?.length - 1]?.text || "Empty query thread.";
                  
                  return (
                    <div
                      key={chat.id}
                      onClick={() => handleSelectConversation(chat.id)}
                      className={`p-3.5 rounded-xl border transition-all text-left flex flex-col justify-between hover:cursor-pointer ${
                        isActive
                          ? "bg-indigo-950/40 border-indigo-500/40"
                          : "bg-[#0b0a23]/10 border-indigo-950/20 hover:bg-indigo-950/15"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-200 truncate max-w-[150px]">{chat.title}</h4>
                          <span className="text-[9px] text-indigo-400 font-mono block mt-0.5">{chat.department}</span>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => handleToggleProperty(chat.id, "isSaved", e)}
                            className={`p-1 rounded transition-colors ${chat.isSaved ? "text-amber-400 bg-amber-500/10" : "text-slate-600 hover:text-slate-400"}`}
                          >
                            <Bookmark className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleToggleProperty(chat.id, "isShared", e)}
                            className={`p-1 rounded transition-colors ${chat.isShared ? "text-blue-400 bg-blue-500/10" : "text-slate-600 hover:text-slate-400"}`}
                          >
                            <Share2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteConversation(chat.id, e)}
                            className="p-1 rounded text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-400 truncate mt-2 leading-relaxed font-sans">{lastText}</p>
                    </div>
                  );
                })
              )}
            </div>
            
            <div className="p-4 border-t border-indigo-950/40 bg-black/20 text-slate-500 text-[10px] font-mono leading-none flex justify-between items-center">
              <span>ACTIVE USER: {user.name}</span>
              <span className="font-extrabold text-indigo-400">ROLE: {user.role}</span>
            </div>
          </div>

          {/* MAIN CHAT viewport */}
          <div className="flex-1 flex flex-col bg-slate-950/20 overflow-hidden relative">
            
            {/* Active thread info header */}
            {currentConvo ? (
              <div className="px-6 py-3.5 border-b border-indigo-950/30 bg-[#0b0a23]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Sparkles className="w-4 h-4 animate-spin-slow" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-white">{currentConvo.title}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] text-slate-400">Security: Tier 1 Clearance</span>
                      <span className="text-[9px] text-teal-400 font-mono bg-teal-500/10 px-1.5 py-0.2 rounded">COGNITIVE INDEX ONLINE</span>
                    </div>
                  </div>
                </div>

                {/* Copilot Mode configuration dropdown */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 bg-black/40 border border-indigo-950/40 px-2 py-1 rounded-lg">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase font-mono">Cognitive Assistant Profile:</span>
                    <select
                      value={copilotMode}
                      onChange={(e: any) => setCopilotMode(e.target.value)}
                      className="bg-transparent border-0 text-white text-[10px] font-bold py-px pl-1 cursor-pointer focus:outline-none"
                    >
                      <option value="standard" className="bg-[#0b0a23]">General Enterprise Advisor</option>
                      <option value="CEO" className="bg-[#0b0a23]">AI CEO Assistant (Strategic)</option>
                      <option value="CFO" className="bg-[#0b0a23]">AI CFO Assistant (Finance)</option>
                      <option value="COO" className="bg-[#0b0a23]">AI COO Assistant (Supply Chain)</option>
                      <option value="CHRO" className="bg-[#0b0a23]">AI CHRO Assistant (HR Mgt)</option>
                      <option value="memory" className="bg-[#0b0a23]">Organizational Memory Node</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setEnableGraphReasoning(!enableGraphReasoning)}>
                    <input
                      type="checkbox"
                      checked={enableGraphReasoning}
                      onChange={() => {}}
                      className="rounded border-indigo-950 bg-black text-indigo-600 focus:ring-0 w-3 h-3 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400 font-bold select-none cursor-pointer">Semantic Knowledge Graph</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-6 py-4 border-b border-indigo-950/30 text-center text-slate-500">
                Please create or select an active intelligence session.
              </div>
            )}

            {/* MESSAGE CONTAINER */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {!currentConvo || (currentConvo.messages && currentConvo.messages.length === 0) ? (
                // Welcome / Landing board inside Chat
                <div className="max-w-3xl mx-auto py-10 space-y-8 text-center">
                  <div>
                    <Bot className="w-14 h-14 text-indigo-500/40 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white tracking-tight">Nexus One General Intelligence Command</h3>
                    <p className="text-xs text-slate-400 mt-2 max-w-lg mx-auto">
                      Access all enterprise ledgers via natural language commands. Automatically trigger ERP changes, generate reports, query low stock SKUs, or review financial risk alert reports.
                    </p>
                  </div>

                  {/* Suggestion Prompts Section */}
                  <div className="space-y-3.5">
                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono text-left">Suggested Command Queries:</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {commandCenterPrompts.map((cmd, idx) => (
                        <div
                          key={idx}
                          onClick={() => {
                            if (!currentConvo) {
                              handleStartNewChat().then(() => handleSendMessage(cmd.query));
                            } else {
                              handleSendMessage(cmd.query);
                            }
                          }}
                          className="bg-[#0b0a23]/25 border border-indigo-950/35 hover:border-indigo-500/30 hover:bg-indigo-950/10 p-3.5 rounded-xl text-left cursor-pointer transition-all hover:-translate-y-px"
                        >
                          <div className="flex justify-between items-center text-xs font-bold text-white">
                            <span>{cmd.title}</span>
                            <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono tracking-wider">{cmd.tag}</span>
                          </div>
                          <p className="text-[10px] text-indigo-400/70 mt-1 font-mono truncate">{cmd.query}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Mutations Section */}
                  <div className="space-y-3.5">
                    <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono text-left">ERP State Side-Effects (Direct Mutation):</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {mutationCommands.map((mut, idx) => {
                        const Icon = mut.icon;
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (!currentConvo) {
                                handleStartNewChat().then(() => handleSendMessage(mut.query));
                              } else {
                                handleSendMessage(mut.query);
                              }
                            }}
                            className="bg-emerald-950/5 border border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-950/10 p-3.5 rounded-xl text-left cursor-pointer transition-all"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-xs font-bold text-slate-200 truncate">{mut.title}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-tight block mb-1">{mut.desc}</p>
                            <span className="text-[8px] font-mono text-emerald-400 font-bold block truncate">{mut.query}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* System Warning notice */}
                  <div className="flex items-center gap-3 bg-[#0b0a23]/30 border border-indigo-950/40 p-4 rounded-xl text-left max-w-lg mx-auto">
                    <Info className="w-5 h-5 text-indigo-400 shrink-0" />
                    <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                      All NLP transactions are recorded directly in the Enterprise Action ledger to improve alignment metrics.
                    </p>
                  </div>

                </div>
              ) : (
                currentConvo.messages.map((m: any, idx: number) => {
                  const isUser = m.sender === "user";
                  return (
                    <div key={idx} className={`flex gap-4 max-w-4xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                      
                      {/* Icon */}
                      <div className={`w-8.5 h-8.5 rounded-lg border flex items-center justify-center shrink-0 ${
                        isUser
                          ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-400"
                          : "bg-indigo-950 border border-indigo-500/10 text-indigo-400"
                      }`}>
                        {isUser ? <Users2 className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>

                      {/* Card Content Body */}
                      <div className="space-y-2">
                        <div className={`p-4 rounded-2xl border leading-relaxed text-xs shadow-lg font-sans max-w-2xl whitespace-pre-wrap text-left ${
                          isUser
                            ? "bg-indigo-600/10 border-indigo-500/20 text-slate-100"
                            : "bg-[#0b0a23]/30 border-indigo-950/40 text-slate-100"
                        }`}>
                          
                          {/* Emulate beautiful custom parser to render pretty headings */}
                          <div className="markdown-body text-slate-100 font-sans tracking-normal leading-relaxed">
                            {m.text.split("\n\n").map((chunk: string, cIdx: number) => {
                              // If it is a heading
                              if (chunk.startsWith("###")) {
                                return <h3 key={cIdx} className="text-base font-bold text-white mt-4 mb-2 first:mt-0 tracking-tight">{chunk.replace("###", "").trim()}</h3>;
                              }
                              if (chunk.startsWith("####")) {
                                return <h4 key={cIdx} className="text-xs font-extrabold text-indigo-400 mt-3 mb-1 uppercase font-mono tracking-wider">{chunk.replace("####", "").trim()}</h4>;
                              }
                              // Parse markdown lists *
                              if (chunk.includes("* ")) {
                                return (
                                  <ul key={cIdx} className="list-disc pl-5 space-y-1 my-2">
                                    {chunk.split("\n").map((line, lIdx) => {
                                      const clearLine = line.replace(/^\s*\*\s*/, "").trim();
                                      if (!clearLine) return null;
                                      return <li key={lIdx} className="text-xs text-slate-300 leading-relaxed">{clearLine}</li>;
                                    })}
                                  </ul>
                                );
                              }
                              // Render dynamic tables beautifully
                              if (chunk.includes("|")) {
                                const rows = chunk.split("\n").filter(r => r.trim() && !r.includes("---"));
                                if (rows.length > 0) {
                                  return (
                                    <div key={cIdx} className="overflow-x-auto my-3 border border-indigo-950/40 rounded-xl bg-black/40">
                                      <table className="w-full text-left text-[11px] font-sans border-collapse">
                                        <thead>
                                          <tr className="border-b border-indigo-950/50 bg-[#0c0a22]/60 text-indigo-300 font-bold">
                                            {rows[0].split("|").filter((_, cellIdx) => cellIdx > 0 && cellIdx < rows[0].split("|").length - 1).map((cell, cellIdx) => (
                                              <th key={cellIdx} className="p-2.5">{cell.trim()}</th>
                                            ))}
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {rows.slice(1).map((row, rIdx) => (
                                            <tr key={rIdx} className="border-b border-indigo-950/15 hover:bg-white/[0.02] transition-colors text-slate-200">
                                              {row.split("|").filter((_, cellIdx) => cellIdx > 0 && cellIdx < row.split("|").length - 1).map((cell, cellIdx) => (
                                                <td key={cellIdx} className="p-2.5 font-mono first:font-sans">{cell.trim()}</td>
                                              ))}
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  );
                                }
                              }
                              // Default text paragraph
                              return <p key={cIdx} className="text-xs text-slate-300 mb-2 leading-relaxed whitespace-pre-line">{chunk}</p>;
                            })}
                          </div>

                        </div>

                        {/* Rating block for assistant */}
                        {!isUser && (
                          <div className="flex items-center gap-4 text-[10px] text-slate-500 font-mono pl-1">
                            <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                            <div className="flex items-center gap-1.5 ml-2 border-l border-indigo-950/50 pl-2.5">
                              <span>Satisfied?</span>
                              <button
                                onClick={() => handleLogFeedback(currentConvo.messages[idx - 1]?.text || "General", m.text, "UP")}
                                className="p-1 hover:text-green-400 hover:bg-green-500/5 rounded transition-all cursor-pointer"
                                title="Factual & helpful response"
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleLogFeedback(currentConvo.messages[idx - 1]?.text || "General", m.text, "DOWN")}
                                className="p-1 hover:text-red-400 hover:bg-red-500/5 rounded transition-all cursor-pointer"
                                title="Inaccurate information"
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })
              )}
              {loading && (
                <div className="flex gap-4 mr-auto max-w-xl animate-pulse">
                  <div className="w-8.5 h-8.5 rounded-lg bg-indigo-950 border border-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                    <Bot className="w-4 h-4 animate-spin-slow" />
                  </div>
                  <div className="p-4 rounded-xl border bg-[#0b0a23]/30 border-indigo-950/40 text-slate-200 py-3.5 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                    <span className="text-xs text-slate-400 font-mono">Consulting Nexus global database memory...</span>
                  </div>
                </div>
              )}
              <div ref={messageEndRef} />
            </div>

            {/* MESSAGE INPUT CONSOLE */}
            {currentConvo && (
              <div className="p-4 border-t border-indigo-950/40 bg-[#070613]/90 shrink-0">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                  
                  {/* Actions buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleVoiceTrigger}
                      className={`p-2.5 rounded-xl border transition-all hover:cursor-pointer ${
                        voiceSynthesizing
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-indigo-950/40 border-indigo-500/25 text-indigo-400 hover:bg-indigo-950"
                      }`}
                      title={voiceSynthesizing ? "Cancel TTS Speaking" : "Synthesize Response Voice"}
                    >
                      <Volume2 className={`w-4 h-4 ${voiceSynthesizing ? "animate-pulse" : ""}`} />
                    </button>

                    <button
                      onClick={handleMicTrigger}
                      className={`p-2.5 rounded-xl border transition-all hover:cursor-pointer ${
                        micActive
                          ? "bg-red-500/15 border-red-500/30 text-red-400 animate-pulse"
                          : "bg-indigo-950/40 border-indigo-500/25 text-indigo-400 hover:bg-indigo-950"
                      }`}
                      title="Simulate Voice Listening"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Type strategic queries (e.g. 'Show overdue invoices', 'Create project XYZ', 'Predict next quarter revenue')..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendMessage();
                    }}
                    className="flex-1 bg-black/40 border border-indigo-950/40 text-white py-2.5 px-4 rounded-xl text-xs focus:outline-none focus:border-indigo-600"
                  />

                  <button
                    onClick={() => handleSendMessage()}
                    className="bg-indigo-600 hover:bg-indigo-700 hover:cursor-pointer text-white p-2.5 rounded-xl transition-all shadow-lg active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                  </button>

                </div>
                
                {micActive && (
                  <div className="max-w-xl mx-auto mt-2 text-center text-[10px] text-indigo-400 font-mono flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                    <span>AI Copilot Speech Matrix Active: Speak Command now...</span>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      )}

      {/* RENDER RISK ACTION CENTER TAB */}
      {activeTab === "action-center" && (
        <div className="p-6 max-w-5xl mx-auto w-full space-y-6 overflow-y-auto">
          <div className="border border-indigo-950/30 bg-[#0b0a23]/25 p-5 rounded-xl shadow-lg">
            <h3 className="text-base font-bold text-white mb-2">Central AI Action Center</h3>
            <p className="text-xs text-slate-400">Continuous enterprise risk diagnostic scanner intercepting threshold values from decentralized SAP clusters.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Risk exceptions tracker */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Live Risk Exceptions Log</h4>
              
              <div className="space-y-3.5">
                {riskAlerts.map((alert) => (
                  <div key={alert.id} className="bg-black/30 border border-indigo-950/30 p-4 rounded-xl flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[9px] font-bold font-mono tracking-widest bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded uppercase">
                          {alert.code}
                        </span>
                        <h5 className="text-xs font-bold text-white">{alert.label}</h5>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{alert.desc}</p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab("chat");
                        handleSendMessage(`Why is there a ${alert.label} risk alert? Provide full insights.`);
                      }}
                      className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0"
                    >
                      <span>Analyze Risk</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick strategic steps scheduler */}
            <div className="bg-[#0b0a23]/30 border border-indigo-950/40 p-5 rounded-xl h-fit space-y-4">
              <div className="flex items-center gap-2 border-b border-indigo-950/30 pb-3">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Copilot Tasks Log</h4>
              </div>

              <div className="space-y-3 text-left">
                <div className="p-3 bg-black/20 border border-indigo-950/30 rounded-lg">
                  <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">AUTON TASK READY</span>
                  <p className="text-xs font-semibold text-slate-200 mt-1">Adjust credit ratios for Apex Logistics</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Recommended because outstanding debt exceeds May thresholds.</p>
                </div>

                <div className="p-3 bg-black/20 border border-indigo-950/30 rounded-lg">
                  <span className="text-[8px] font-bold text-amber-400 uppercase tracking-widest block font-mono">DECISION REQUIREMENT</span>
                  <p className="text-xs font-semibold text-slate-200 mt-1">Sourcing PO Replenish SKU-990</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Currently inventory margins are short of 15,000 baseline.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* RENDER ANALYTICS TAB */}
      {activeTab === "analytics" && (
        <div id="copilot-analytics-view" className="p-6 max-w-5xl mx-auto w-full space-y-8 overflow-y-auto font-sans">
          
          <div className="bg-gradient-to-tr from-[#0b0a23]/30 to-[#0c051f]/50 border border-indigo-950/40 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h3 className="text-lg font-black text-white">Copilot Performance Analytics</h3>
              <p className="text-xs text-slate-400 mt-1">Trace search indexing accuracy, recommendations click-through rates, and general agent transaction workloads.</p>
            </div>
            
            <button
              onClick={fetchCopilotAnalytics}
              className="bg-indigo-600 hover:bg-indigo-700 hover:cursor-pointer text-white text-xs px-4 py-2 rounded-xl flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Update Indicators</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="bg-[#0b0a23]/40 border border-indigo-950/40 p-5 rounded-xl shadow-md">
              <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Inquiry Cycle Count</p>
              <h4 className="text-3xl font-black text-white mt-1.5">{analytics.totalQueries} Queries</h4>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">Sync latency standard: &lt; 150ms</p>
            </div>

            <div className="bg-[#0b0a23]/40 border border-indigo-950/40 p-5 rounded-xl shadow-md">
              <p className="text-[9px] font-bold text-teal-400 uppercase tracking-wider font-mono">Inference Accuracy rating</p>
              <h4 className="text-3xl font-black text-white mt-1.5">{analytics.aiAccuracy}%</h4>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">Verified against master ledger values</p>
            </div>

            <div className="bg-[#0b0a23]/40 border border-indigo-950/40 p-5 rounded-xl shadow-md">
              <p className="text-[9px] font-bold text-amber-400 uppercase tracking-wider font-mono">Recommendation Acceptance</p>
              <h4 className="text-3xl font-black text-white mt-1.5">{analytics.acceptanceRate}%</h4>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">Signed authorizations target: &gt;90%</p>
            </div>

            <div className="bg-[#0b0a23]/40 border border-indigo-950/40 p-5 rounded-xl shadow-md">
              <p className="text-[9px] font-bold text-fuchsia-400 uppercase tracking-wider font-mono">Executive Satisfaction</p>
              <h4 className="text-3xl font-black text-white mt-1.5">{analytics.systemSatisfaction} / 5.0</h4>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">Based on corporate feedback loops</p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            <div className="bg-black/30 border border-indigo-950/30 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono mb-4">Daily Transaction Volumes</h4>
              
              <div className="flex items-end justify-between gap-2.5 h-40 pt-4">
                {analytics.usageHistory?.map((day: any, idx: number) => (
                  <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                    <span className="text-[10px] font-bold text-slate-400 font-mono mb-1">{day.count}</span>
                    <div className="w-full bg-[#0c0a22] border border-indigo-500/20 rounded-t h-full max-w-[28px] overflow-hidden justify-end flex flex-col">
                      <div className="bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t" style={{ height: `${(day.count / 40) * 100}%` }}></div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono mt-2">{day.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-black/30 border border-indigo-950/30 p-5 rounded-xl space-y-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">High-Density Solved Requests</h4>
              
              <div className="space-y-3.5">
                {analytics.popularQueries?.map((pq: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center text-xs border-b border-indigo-950/20 pb-2">
                    <span className="text-slate-300 font-mono">{pq.query}</span>
                    <span className="font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg">{pq.count} hits</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Feedback Form */}
          <div className="bg-[#0b0a23]/20 border border-indigo-950/30 p-6 rounded-2xl text-left max-w-xl mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Submit Corporate Alignment Note</h4>
            </div>
            
            <p className="text-[11px] text-slate-400 leading-normal">
              Help fine-tune the centralized corporate copilot parser patterns by logging custom execution constraints or departmental guidelines.
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              onAddNotification("Training Feed Logged", "Inference guidelines submitted to background system.", "COPILOT");
            }} className="space-y-3">
              <textarea
                placeholder="Specify precise context factors (e.g. 'Ensure all material safety margins are strictly tied to May inventory allocations')..."
                required
                rows={3}
                className="w-full bg-black/40 border border-indigo-950/40 text-slate-200 p-3 rounded-lg text-xs font-sans focus:outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md"
              >
                Log Constraint Parameters
              </button>
            </form>
          </div>

        </div>
      )}

    </div>
  );
}
