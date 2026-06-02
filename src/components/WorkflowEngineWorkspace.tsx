/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  GitCommit, 
  Workflow, 
  Plus, 
  FileText, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ChevronRight, 
  ArrowRight, 
  RefreshCw, 
  Filter, 
  UserCheck, 
  FileCheck, 
  NotebookTabs, 
  Activity, 
  Send, 
  BookOpen, 
  ShieldAlert, 
  AlertCircle,
  HelpCircle,
  Calendar,
  Building,
  Briefcase
} from "lucide-react";

interface WorkflowItem {
  id: string;
  type: "journal" | "invoice" | "po";
  title: string;
  amount: number;
  date: string;
  status: string;
  workflowStatus: "DRAFT" | "PENDING_MANAGER" | "PENDING_CFO" | "PENDING_FINAL" | "APPROVED" | "REJECTED";
  approvalHistory: {
    step: string;
    actor: string;
    actorRole: string;
    action: "SUBMIT" | "APPROVE" | "REJECT" | "COMMENT";
    timestamp: string;
    comment?: string;
  }[];
  details: any;
}

interface WorkflowEngineWorkspaceProps {
  user: {
    id: string;
    name: string;
    role: string;
    email: string;
  };
  onPostActivity?: (action: string, details: string) => void;
  onAddNotification?: (title: string, description: string, category: string) => void;
}

export default function WorkflowEngineWorkspace({ user, onPostActivity, onAddNotification }: WorkflowEngineWorkspaceProps) {
  const [items, setItems] = useState<WorkflowItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [selectedItem, setSelectedItem] = useState<WorkflowItem | null>(null);
  
  // Interface states
  const [filterType, setFilterType] = useState<"ALL" | "journal" | "invoice" | "po">("ALL");
  const [filterChain, setFilterChain] = useState<"ALL" | "DRAFT" | "PENDING_MANAGER" | "PENDING_CFO" | "PENDING_FINAL" | "APPROVED" | "REJECTED">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Custom execution role simulation (Employee, Dept Manager, CFO, CEO)
  const [simRole, setSimRole] = useState<string>("CEO");
  const [simName, setSimName] = useState<string>("AI Operator");
  
  // New Item Drafting inputs
  const [isCreatingDraft, setIsCreatingDraft] = useState<boolean>(false);
  const [draftType, setDraftType] = useState<"journal" | "invoice" | "po">("journal");
  const [draftComment, setDraftComment] = useState<string>("");

  // Draft form data state
  const [journalData, setJournalData] = useState({
    description: "",
    reference: "",
    debitAccount: "511000",
    creditAccount: "211000",
    amount: "45000",
    currency: "INR"
  });

  const [invoiceData, setInvoiceData] = useState({
    vendorName: "",
    vendorId: "v-01",
    item: "",
    amount: "72000",
    dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split("T")[0],
  });

  const [poData, setPoData] = useState({
    vendorName: "",
    vendorId: "v-01",
    item: "",
    quantity: "15",
    unitPrice: "450",
  });

  // Action states (approving or rejecting)
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [actionComment, setActionComment] = useState<string>("");

  // Setup defaults for Role mapping
  useEffect(() => {
    if (user) {
      setSimName(user.name);
      if (user.role.includes("CFO") || user.role === "CFO") {
        setSimRole("CFO");
      } else if (user.role.includes("CEO") || user.role.includes("Super Admin")) {
        setSimRole("CEO");
      } else if (user.role.includes("Manager")) {
        setSimRole("MANAGER");
      } else {
        setSimRole("EMPLOYEE");
      }
    }
  }, [user]);

  // Read workflows list from backend
  useEffect(() => {
    async function loadWorkflows() {
      setLoading(true);
      try {
        const res = await fetch("/api/workflows/items");
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
          
          // Re-select selectedItem if still active
          if (selectedItem) {
            const found = (data.items || []).find((x: any) => x.id === selectedItem.id && x.type === selectedItem.type);
            if (found) setSelectedItem(found);
          } else if (data.items && data.items.length > 0) {
            setSelectedItem(data.items[0]);
          }
        }
      } catch (err) {
        console.error("Failed loading workflows: ", err);
      } finally {
        setLoading(false);
      }
    }
    loadWorkflows();
  }, [refreshKey]);

  // Execute approval / rejection
  const handleWorkflowAction = async (itemId: string, itemType: "journal" | "invoice" | "po", actionType: "SUBMIT" | "APPROVE" | "REJECT") => {
    setBtnLoading(true);
    try {
      const res = await fetch("/api/workflows/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: itemId,
          type: itemType,
          action: actionType,
          actor: simName,
          actorRole: simRole,
          comment: actionComment.trim() || undefined
        })
      });

      if (res.ok) {
        setActionComment("");
        setRefreshKey(prev => prev + 1);
        const actionLabel = actionType === "APPROVE" ? "Approved" : actionType === "REJECT" ? "Rejected" : "Submitted";
        onAddNotification?.(
          `Workflow Engine`, 
          `Item ${itemId} (${itemType}) status successfully transitioned: ${actionLabel}`, 
          actionType === "REJECT" ? "WARNING" : "SUCCESS"
        );
      } else {
        const error = await res.json();
        alert(`Action failed: ${error.error || "Server issue"}`);
      }
    } catch (err: any) {
      alert(`Connection failed: ${err.message}`);
    } finally {
      setBtnLoading(false);
    }
  };

  // Create new workflow item
  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setBtnLoading(true);
    try {
      let payload = {};
      if (draftType === "journal") {
        payload = { ...journalData, userName: simName };
      } else if (draftType === "invoice") {
        payload = { ...invoiceData, userName: simName };
      } else if (draftType === "po") {
        payload = { ...poData, userName: simName };
      }

      const res = await fetch("/api/workflows/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: draftType, payload })
      });

      if (res.ok) {
        const data = await res.json();
        setRefreshKey(prev => prev + 1);
        setIsCreatingDraft(false);
        onAddNotification?.("Draft Compiled", `New workflow draft created successfully: ${data.id}`, "SUCCESS");
        onPostActivity?.("WORKFLOW_DRAFT_CREATED", `Drafted new ${draftType} entity in workflow registry: ${data.id}`);
        
        // Let's reset forms
        setJournalData({ description: "", reference: "", debitAccount: "511000", creditAccount: "211000", amount: "45000", currency: "INR" });
        setInvoiceData({ vendorName: "", vendorId: "v-01", item: "", amount: "72000", dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split("T")[0] });
        setPoData({ vendorName: "", vendorId: "v-01", item: "", quantity: "15", unitPrice: "450" });
      } else {
        const err = await res.json();
        alert(`Failed: ${err.error}`);
      }
    } catch (err: any) {
      alert(`Draft failure: ${err.message}`);
    } finally {
      setBtnLoading(false);
    }
  };

  // Filter items
  const filteredItems = items.filter(item => {
    const matchesType = filterType === "ALL" || item.type === filterType;
    const matchesChain = filterChain === "ALL" || item.workflowStatus === filterChain;
    
    const term = searchQuery.toLowerCase();
    const matchesSearch = 
      item.id.toLowerCase().includes(term) ||
      item.title.toLowerCase().includes(term) ||
      item.workflowStatus.toLowerCase().includes(term) ||
      (item.details?.vendorName && item.details.vendorName.toLowerCase().includes(term));

    return matchesType && matchesChain && matchesSearch;
  });

  // Calculate stats
  const totalPendingCount = items.filter(i => i.workflowStatus.startsWith("PENDING")).length;
  const totalApprovedCount = items.filter(i => i.workflowStatus === "APPROVED").length;
  const totalDraftCount = items.filter(i => i.workflowStatus === "DRAFT").length;
  const totalValueApproved = items
    .filter(i => i.workflowStatus === "APPROVED")
    .reduce((sum, item) => sum + item.amount, 0);

  // Helper render of status badges
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded-lg font-mono">APPROVED</span>;
      case "REJECTED":
        return <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold rounded-lg font-mono">REJECTED</span>;
      case "DRAFT":
        return <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-650 text-[10px] font-bold rounded-lg font-mono">DRAFT</span>;
      case "PENDING_MANAGER":
        return <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold rounded-lg font-mono">MGR APPROVAL</span>;
      case "PENDING_CFO":
        return <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-lg font-mono">CFO APPROVAL</span>;
      case "PENDING_FINAL":
        return <span className="px-2.5 py-1 bg-violet-50 border border-violet-200 text-violet-700 text-[10px] font-bold rounded-lg font-mono">FINAL EXEC APPROVAL</span>;
      default:
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[10px] font-mono rounded">{status}</span>;
    }
  };

  // Helper to determine active step in visual chain
  const getStepIndex = (wfStatus: string) => {
    switch (wfStatus) {
      case "DRAFT": return 0;
      case "PENDING_MANAGER": return 1;
      case "PENDING_CFO": return 2;
      case "PENDING_FINAL": return 3;
      case "APPROVED": return 4;
      case "REJECTED": return -1;
      default: return 0;
    }
  };

  const currentStepNum = selectedItem ? getStepIndex(selectedItem.workflowStatus) : 0;

  return (
    <div id="workflow-engine-workspace" className="space-y-6 max-w-7xl mx-auto pb-12 font-sans text-slate-800">
      
      {/* HEADER BANNER */}
      <div className="bg-[#1e1b4b] border border-indigo-900 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 h-48 w-48 bg-gradient-to-bl from-indigo-500/15 to-transparent pointer-events-none" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full border border-indigo-400/25">
              General Ledger Control
            </span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Workflow className="w-8 h-8 text-indigo-400" /> Enterprise Workflow Engine
          </h1>
          <p className="text-indigo-250 text-xs md:text-sm text-indigo-250 max-w-2xl leading-relaxed text-indigo-200">
            Automated approval routing matrix for critical general ledger assets and operations. Support multi-step chains spanning managers, financial controller audits, and final executive boardroom authorizations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 self-stretch md:self-auto justify-end">
          <button
            onClick={() => setIsCreatingDraft(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" />
            <span>Draft Document</span>
          </button>
          
          <button
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-400" : ""}`} />
            <span>Poll Engine</span>
          </button>
        </div>
      </div>

      {/* WORKFLOW SUMMARY STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:shadow-md transition">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Submitted Pool</span>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{totalPendingCount} items</div>
          <div className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 pt-1 border-t border-slate-50">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Active approvals pending</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:shadow-md transition">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Released Assets</span>
          <div className="text-3xl font-black text-indigo-600 tracking-tight">{totalApprovedCount} items</div>
          <div className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 pt-1 border-t border-slate-50">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Reconciled in global registers</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:shadow-md transition">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Approved Volume</span>
          <div className="text-3xl font-black text-slate-900 tracking-tight">₹{totalValueApproved.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 pt-1 border-t border-slate-50">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span>Audit Ledger Balance</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:shadow-md transition">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Operator Drafts</span>
          <div className="text-3xl font-black text-slate-500 tracking-tight">{totalDraftCount} items</div>
          <div className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 pt-1 border-t border-slate-50">
            <Activity className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>Unsubmitted drafts in grid</span>
          </div>
        </div>
      </div>

      {/* CORE MATRIX SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: FILTER PANEL & LISTING SATELLITE (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          
          {/* SEARCH & FILTER CONTROLS */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Query Filters</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search workflow ID, supplier, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 text-xs border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:outline-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "ALL", label: "All Forms" },
                { id: "journal", label: "Journals" },
                { id: "invoice", label: "Invoices" },
                { id: "po", label: "Purchase Orders" }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id as any)}
                  className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg transition cursor-pointer ${
                    filterType === type.id 
                      ? "bg-slate-900 text-white" 
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                { id: "ALL", label: "All Status" },
                { id: "DRAFT", label: "Draft" },
                { id: "PENDING_MANAGER", label: "MGR" },
                { id: "PENDING_CFO", label: "CFO" },
                { id: "PENDING_FINAL", label: "EXEC" },
                { id: "APPROVED", label: "Approved" },
                { id: "REJECTED", label: "Rejected" }
              ].map(chain => (
                <button
                  key={chain.id}
                  onClick={() => setFilterChain(chain.id as any)}
                  className={`px-2 py-1 text-[9px] font-bold border rounded transition cursor-pointer ${
                    filterChain === chain.id 
                      ? "bg-indigo-50 text-indigo-700 border-indigo-300" 
                      : "border-slate-200 text-slate-500 bg-white hover:bg-slate-50"
                  }`}
                >
                  {chain.label}
                </button>
              ))}
            </div>
          </div>

          {/* ITEM LIST */}
          <div className="space-y-2 border-t border-slate-100 pt-4 h-[550px] overflow-y-auto pr-1">
            {loading ? (
              <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                <span>Loading active ledger queues...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-xs italic">
                No matching workflow entities registered in ledger database.
              </div>
            ) : (
              filteredItems.map(item => {
                const isSelected = selectedItem?.id === item.id && selectedItem?.type === item.type;
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    onClick={() => setSelectedItem(item)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between gap-2.5 ${
                      isSelected 
                        ? "bg-indigo-50/50 border-indigo-500/80 shadow-sm" 
                        : "bg-white border-slate-200 hover:border-slate-350 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 uppercase font-bold">
                          <span className={`w-2 h-2 rounded-full ${
                            item.type === "journal" 
                              ? "bg-amber-400" 
                              : item.type === "invoice" 
                                ? "bg-indigo-400" 
                                : "bg-purple-400"
                          }`} />
                          <span>{item.type} • {item.id}</span>
                        </div>
                        <h4 className="font-semibold text-xs text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                          {item.title}
                        </h4>
                      </div>

                      <div className="text-right space-y-1 check">
                        <div className="font-extrabold text-xs text-slate-950 font-mono">
                          ₹{item.amount.toLocaleString()}
                        </div>
                        <span className="text-[9px] text-slate-400 font-mono block">
                          {item.date}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                      <span>History: <strong>{item.approvalHistory.length} logs</strong></span>
                      {renderStatusBadge(item.workflowStatus)}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: WORKFLOW LIFECYCLE MONITOR & ACTION STATION (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 min-h-[600px]">
          
          {selectedItem ? (
            <div className="space-y-6">
              
              {/* STAGE CONTROLLER TOOLBAR */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest font-mono">DEPARTMENT STAGING VIEW</div>
                  <h3 className="text-sm font-extrabold tracking-tight flex items-center gap-2">
                    <span className="text-white text-xs">{selectedItem.type.toUpperCase()}:</span> 
                    <span className="text-indigo-300 font-mono">{selectedItem.id}</span>
                  </h3>
                </div>

                {/* ROLE SIMULATOR PICKER */}
                <div className="flex items-center gap-2 text-xs shrink-0 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
                  <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider pl-1 font-mono">SIM AS:</span>
                  <select 
                    value={simRole} 
                    onChange={(e) => setSimRole(e.target.value)} 
                    className="bg-[#0f172a] text-slate-250 font-extrabold text-[10px] rounded border border-slate-700 p-1 text-indigo-300 outline-none cursor-pointer"
                  >
                    <option value="EMPLOYEE">Employee (Create)</option>
                    <option value="MANAGER">Dept Manager (Approve #1)</option>
                    <option value="CFO">AI CFO Marcus (Approve #2)</option>
                    <option value="CEO">AI CEO CEO (Board Release)</option>
                  </select>
                </div>
              </div>

              {/* HORIZONTAL APPROVAL PIPELINE TRACKER */}
              <div id="visual-pipeline" className="space-y-3 p-4 bg-slate-50/50 border border-slate-200 rounded-2xl">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-extrabold uppercase font-mono tracking-widest">
                  <span>Routing Progress Index</span>
                  <span>Step {Math.max(0, currentStepNum)} of 4</span>
                </div>

                <div className="relative flex justify-between items-center py-4 px-2 select-none">
                  {/* Pipeline gray/blue background line */}
                  <div className="absolute left-[36px] right-[36px] top-1/2 -translate-y-1/2 h-[3px] bg-slate-200 pointer-events-none" />
                  <div 
                    className="absolute left-[36px] top-1/2 -translate-y-1/2 h-[3px] bg-indigo-500 pointer-events-none transition-all duration-350" 
                    style={{ 
                      width: selectedItem.workflowStatus === "REJECTED" 
                        ? "0%" 
                        : `${Math.min(100, (currentStepNum / 4) * 100)}%` 
                    }} 
                  />

                  {/* STEP 1: Draft */}
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                      currentStepNum >= 0 && selectedItem.workflowStatus !== "REJECTED"
                        ? "bg-indigo-500 border-indigo-600 text-white shadow-md"
                        : "bg-slate-100 border-slate-350 text-slate-400"
                    }`}>
                      1
                    </div>
                    <span className="text-[10px] font-bold text-slate-900">Draft</span>
                  </div>

                  {/* STEP 2: Dept Manager Approval */}
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                      currentStepNum >= 2 && selectedItem.workflowStatus !== "REJECTED"
                        ? "bg-indigo-500 border-indigo-600 text-white shadow-md"
                        : selectedItem.workflowStatus === "PENDING_MANAGER"
                          ? "bg-amber-400 border-amber-500 text-slate-900 animate-pulse shadow-md"
                          : "bg-white border-slate-300 text-slate-400"
                    }`}>
                      2
                    </div>
                    <span className="text-[10px] font-bold text-slate-900">Dept Mgr</span>
                  </div>

                  {/* STEP 3: CFO Audit Evaluation */}
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                      currentStepNum >= 3 && selectedItem.workflowStatus !== "REJECTED"
                        ? "bg-indigo-500 border-indigo-600 text-white shadow-md"
                        : selectedItem.workflowStatus === "PENDING_CFO"
                          ? "bg-amber-400 border-amber-500 text-slate-900 animate-pulse shadow-md"
                          : "bg-white border-slate-300 text-slate-400"
                    }`}>
                      3
                    </div>
                    <span className="text-[10px] font-bold text-slate-900">CFO Audit</span>
                  </div>

                  {/* STEP 4: Board Room Release */}
                  <div className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                      selectedItem.workflowStatus === "APPROVED"
                        ? "bg-emerald-500 border-emerald-600 text-white shadow-md"
                        : selectedItem.workflowStatus === "PENDING_FINAL"
                          ? "bg-amber-400 border-amber-500 text-slate-900 animate-pulse"
                          : "bg-white border-slate-300 text-slate-400"
                    }`}>
                      4
                    </div>
                    <span className="text-[10px] font-bold text-slate-900">Boardroom</span>
                  </div>
                </div>

                {selectedItem.workflowStatus === "REJECTED" && (
                  <div className="p-3 bg-rose-50 border border-rose-150 rounded-xl flex items-center gap-2.5 text-xs text-rose-800">
                    <XCircle className="w-4 h-4 text-rose-500" />
                    <span>Workflow halted. Document has been marked as <strong>REJECTED</strong>.</span>
                  </div>
                )}
              </div>

              {/* DETAILS PANEL CARDS */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-450 border-b border-indigo-100 pb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-500" strokeWidth={2.5} /> Document Parameters & payload
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-400">Ledger Index Code:</span>
                      <strong className="font-mono text-slate-900 font-extrabold">{selectedItem.id}</strong>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-400">Asset Valuation Amount:</span>
                      <strong className="font-mono text-slate-900 text-indigo-600 font-extrabold">₹{selectedItem.amount.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-50">
                      <span className="text-slate-400">Posting Date Calendar:</span>
                      <span className="text-slate-700">{selectedItem.date}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedItem.type === "journal" && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Debit Ledger GL:</span>
                          <strong className="font-mono text-slate-800">{selectedItem.details?.debitAccount || "511000"}</strong>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Credit Ledger GL:</span>
                          <strong className="font-mono text-slate-800">{selectedItem.details?.creditAccount || "211000"}</strong>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Reference:</span>
                          <span className="text-slate-700 italic max-w-[150px] truncate">{selectedItem.details?.reference || "-"}</span>
                        </div>
                      </>
                    )}

                    {selectedItem.type === "invoice" && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Vendor Supplier:</span>
                          <strong className="text-slate-900">{selectedItem.details?.vendorName || "Service Supplier"}</strong>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Due Expiry Date:</span>
                          <span className="text-slate-700 font-mono text-rose-600 font-semibold">{selectedItem.details?.dueDate || "-"}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Expense Label:</span>
                          <span className="text-slate-700 font-semibold truncate max-w-[150px]">{selectedItem.details?.item || "-"}</span>
                        </div>
                      </>
                    )}

                    {selectedItem.type === "po" && (
                      <>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Supplied Vendor:</span>
                          <strong className="text-slate-900">{selectedItem.details?.vendorName || "Service Supplier"}</strong>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Item Name:</span>
                          <span className="text-slate-700 font-semibold truncate max-w-[150px]">{selectedItem.details?.item || "-"}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                          <span className="text-slate-400">Order Metrics:</span>
                          <span className="text-slate-700 font-mono">{selectedItem.details?.quantity} x ₹{selectedItem.details?.unitPrice}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-indigo-50/15 p-3 rounded-xl border border-indigo-100/40 text-[11px] text-slate-500 leading-relaxed font-sans">
                  <strong>Description Narrative:</strong> {selectedItem.details?.description || selectedItem.details?.item || "No custom ledger narration supplied. Generated under generic automatic business flow rules."}
                </div>
              </div>

              {/* ACTION STATION CONTROLS */}
              {selectedItem.workflowStatus !== "APPROVED" && (
                <div className="border border-slate-200 bg-slate-50 rounded-2xl p-4.5 space-y-3">
                  <div className="flex justify-between items-center">
                    <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-indigo-500" /> Executive Staging Actions
                    </h5>
                    <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-extrabold font-mono">ROLE: {simRole}</span>
                  </div>

                  <div className="space-y-3">
                    <textarea
                      placeholder="Append comments, clearance tokens, auditing remarks or notes..."
                      value={actionComment}
                      onChange={(e) => setActionComment(e.target.value)}
                      className="w-full bg-white text-xs border border-slate-200 rounded-xl px-3 py-2 h-16 resize-none focus:outline-indigo-500 focus:outline transition"
                    />

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleWorkflowAction(selectedItem.id, selectedItem.type, "APPROVE")}
                        disabled={btnLoading}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer shadow-lg shadow-emerald-600/10 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span>
                          {selectedItem.workflowStatus === "DRAFT" 
                            ? "Submit to Manager Approval" 
                            : selectedItem.workflowStatus === "PENDING_MANAGER" 
                              ? "Certify & Escalate to CFO" 
                              : selectedItem.workflowStatus === "PENDING_CFO" 
                                ? "Audit & Escalate to CEO" 
                                : "Approve & Release Ledger Asset"}
                        </span>
                      </button>

                      <button
                        onClick={() => handleWorkflowAction(selectedItem.id, selectedItem.type, "REJECT")}
                        disabled={btnLoading || selectedItem.workflowStatus === "DRAFT" || selectedItem.workflowStatus === "REJECTED"}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-350 font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TIMELINE & APPROVAL HISTORY */}
              <div id="workflow-timeline" className="space-y-4 pt-2">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-450 border-b border-indigo-100 pb-2 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-indigo-500" /> Approval Trajectory Timeline
                </h4>

                {selectedItem.approvalHistory && selectedItem.approvalHistory.length > 0 ? (
                  <div className="relative pl-6 space-y-4">
                    {/* Visual vertical connector timeline */}
                    <div className="absolute left-2.5 top-1.5 bottom-1.5 w-[2px] bg-slate-150" />

                    {selectedItem.approvalHistory.map((h, i) => (
                      <div key={i} className="relative group">
                        {/* Bullet */}
                        <div className={`absolute -left-[20px] top-1.5 w-3 h-3 rounded-full border-2 transition ${
                          h.action === "REJECT" 
                            ? "bg-rose-500 border-rose-600" 
                            : h.action === "SUBMIT"
                              ? "bg-indigo-500 border-indigo-600"
                              : "bg-emerald-500 border-emerald-600"
                        }`} />

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1 group-hover:bg-slate-50/80 transition-colors">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <span className="font-extrabold text-slate-900 block">{h.step}</span>
                              <p className="text-[10px] text-slate-500">
                                Executed by: <strong className="text-slate-700 font-semibold">{h.actor}</strong> ({h.actorRole})
                              </p>
                            </div>
                            <span className="text-[9px] text-slate-400 font-mono">
                              {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          
                          {h.comment && (
                            <div className="text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-100 italic mt-1.5">
                              "{h.comment}"
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-slate-50 text-slate-400 text-xs italic rounded-2xl">
                    No timeline tracking records registered. Submit this document to start auditing.
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 text-slate-400 space-y-3">
              <Workflow className="w-10 h-10 text-slate-300 animate-pulse" />
              <div>
                <h4 className="text-sm font-semibold text-slate-700">No Document Selected</h4>
                <p className="text-xs text-slate-400">Select an active ledger item from the left tracking panel.</p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* DRAFT DRAWER / MODAL DIALOG */}
      {isCreatingDraft && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="w-4.5 h-4.5 text-indigo-500" /> Start Workflow Draft
              </h3>
              <button 
                onClick={() => setIsCreatingDraft(false)}
                className="text-slate-400 hover:text-slate-650 font-bold p-1 hover:bg-slate-100 rounded-lg cursor-pointer transition text-xs"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleCreateDraft} className="space-y-4 text-xs">
              
              {/* Type toggle */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Ledger Node Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "journal", label: "Journal Entry" },
                    { id: "invoice", label: "Vendor Invoice" },
                    { id: "po", label: "Purchase Order" }
                  ].map(dt => (
                    <button
                      key={dt.id}
                      type="button"
                      onClick={() => setDraftType(dt.id as any)}
                      className={`py-2 px-3 text-center rounded-xl font-bold border transition cursor-pointer ${
                        draftType === dt.id 
                          ? "bg-indigo-50 border-indigo-500 text-indigo-600 shadow-xs" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {dt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* DYNAMIC FORM INNER FIELDS */}
              {draftType === "journal" && (
                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-220">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Reference / Voucher</label>
                      <input
                        type="text"
                        placeholder="e.g. INF-AWS-24"
                        value={journalData.reference}
                        onChange={(e) => setJournalData({ ...journalData, reference: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Amount (INR)</label>
                      <input
                        type="number"
                        placeholder="45000"
                        value={journalData.amount}
                        onChange={(e) => setJournalData({ ...journalData, amount: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Debit GL Account</label>
                      <select 
                        value={journalData.debitAccount}
                        onChange={(e) => setJournalData({ ...journalData, debitAccount: e.target.value })}
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl outline-none"
                      >
                        <option value="101000">101000 - Liquid Bank Cash Account</option>
                        <option value="511000">511000 - AWS Computing Systems Expense</option>
                        <option value="512000">512000 - Human Personnel Wages</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Credit GL Account</label>
                      <select
                        value={journalData.creditAccount}
                        onChange={(e) => setJournalData({ ...journalData, creditAccount: e.target.value })}
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl outline-none"
                      >
                        <option value="211000">211000 - Accounts Payable Accrual</option>
                        <option value="101000">101000 - Liquid Bank Cash Account</option>
                        <option value="410000">410000 - Enterprise SaaS Revenue</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Narration Narrative</label>
                    <input
                      type="text"
                      placeholder="AWS Cloud computing structures billing entry"
                      value={journalData.description}
                      onChange={(e) => setJournalData({ ...journalData, description: e.target.value })}
                      required
                      className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                    />
                  </div>
                </div>
              )}

              {draftType === "invoice" && (
                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-220">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Vendor supplier name</label>
                    <input
                      type="text"
                      placeholder="Google Cloud Platforms INC"
                      value={invoiceData.vendorName}
                      onChange={(e) => setInvoiceData({ ...invoiceData, vendorName: e.target.value })}
                      required
                      className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Invoice Amount (INR)</label>
                      <input
                        type="number"
                        placeholder="72000"
                        value={invoiceData.amount}
                        onChange={(e) => setInvoiceData({ ...invoiceData, amount: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Payment Due Date</label>
                      <input
                        type="date"
                        value={invoiceData.dueDate}
                        onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Supplier Statement Desc</label>
                    <input
                      type="text"
                      placeholder="SaaS Analytics core implementation work orders"
                      value={invoiceData.item}
                      onChange={(e) => setInvoiceData({ ...invoiceData, item: e.target.value })}
                      required
                      className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                    />
                  </div>
                </div>
              )}

              {draftType === "po" && (
                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-220">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Supplying Vendor Corp</label>
                    <input
                      type="text"
                      placeholder="Dell Hardware Technologies"
                      value={poData.vendorName}
                      onChange={(e) => setPoData({ ...poData, vendorName: e.target.value })}
                      required
                      className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Order Unit Quantity</label>
                      <input
                        type="number"
                        placeholder="15"
                        value={poData.quantity}
                        onChange={(e) => setPoData({ ...poData, quantity: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Unit Price (INR)</label>
                      <input
                        type="number"
                        placeholder="450"
                        value={poData.unitPrice}
                        onChange={(e) => setPoData({ ...poData, unitPrice: e.target.value })}
                        required
                        className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Order Item Specifications</label>
                    <input
                      type="text"
                      placeholder="Developer desktop station accessory racks"
                      value={poData.item}
                      onChange={(e) => setPoData({ ...poData, item: e.target.value })}
                      required
                      className="w-full bg-white border border-slate-250 p-2 rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={btnLoading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold p-2.5 rounded-xl transition cursor-pointer"
                >
                  {btnLoading ? "Drafting..." : "Compile Entry in Database"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreatingDraft(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-650 p-2.5 rounded-xl font-bold cursor-pointer transition border border-slate-250"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
