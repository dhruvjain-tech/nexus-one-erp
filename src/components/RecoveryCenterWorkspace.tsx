import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Trash2, 
  RefreshCw, 
  History, 
  FileText, 
  BarChart, 
  Database, 
  Check, 
  AlertTriangle, 
  Clock, 
  User, 
  Search, 
  Filter, 
  ArrowLeft,
  Calendar,
  Lock,
  ArrowRight,
  Shield,
  Download,
  ShieldAlert,
  ArrowUpDown,
  SlidersHorizontal
} from "lucide-react";
import { getSavedErrorLogs, clearSavedErrorLogs, AppErrorLog } from "../errorLogger";

interface RecoveryCenterWorkspaceProps {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  onPostActivity?: (action: string, details: string) => void;
  onAddNotification?: (type: string, title: string, text: string) => void;
}

export default function RecoveryCenterWorkspace({
  user,
  onPostActivity,
  onAddNotification
}: RecoveryCenterWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"soft-delete" | "audit" | "versioning" | "retention" | "backups" | "error-center">("soft-delete");
  
  // Advanced audit logging states for Search, Filter, Sort, Pagination
  const [auditSortBy, setAuditSortBy] = useState<string>("created_at");
  const [auditSortOrder, setAuditSortOrder] = useState<"asc" | "desc">("desc");
  const [auditPage, setAuditPage] = useState<number>(1);
  const [auditPageSize, setAuditPageSize] = useState<number>(10);
  const [auditModuleFilter, setAuditModuleFilter] = useState<string>("ALL");
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>("ALL");

  // Local exception testing framework state
  const [simulateSection, setSimulateSection] = useState<string>("");
  const [sessionErrorsCount, setSessionErrorsCount] = useState<number>(0);
  
  // States for Soft Delete recovery
  const [archivedRecords, setArchivedRecords] = useState<Record<string, any[]>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>("Product");
  const [loadingArchived, setLoadingArchived] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // States for Audit Logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [auditSearch, setAuditSearch] = useState<string>("");
  const [auditFilter, setAuditFilter] = useState<string>("ALL");
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);

  // States for Version Control
  const [versionHistory, setVersionHistory] = useState<any[]>([]);
  const [selectedEntityCategory, setSelectedEntityCategory] = useState<string>("Product");
  const [selectedEntityId, setSelectedEntityId] = useState<string>("");
  const [itemVersions, setItemVersions] = useState<any[]>([]);
  const [v1, setV1] = useState<number | null>(null);
  const [v2, setV2] = useState<number | null>(null);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // States for Retention Stats
  const [retentionStats, setRetentionStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(false);

  // States for Backups
  const [backupsList, setBackupsList] = useState<any[]>([]);
  const [loadingBackups, setLoadingBackups] = useState<boolean>(false);
  const [backupTypeToCreate, setBackupTypeToCreate] = useState<string>("DAILY");

  // Load soft deleted records
  const fetchArchived = async () => {
    setLoadingArchived(true);
    try {
      const res = await fetch("/api/recovery/archived-records");
      const data = await res.json();
      setArchivedRecords(data || {});
      // Prefill standard entity selector if records exist
      const keys = Object.keys(data || {});
      if (keys.length > 0 && !keys.includes(selectedCategory)) {
        setSelectedCategory(keys[0]);
      }
    } catch (e) {
      console.error("Error loading soft-deleted records", e);
    } finally {
      setLoadingArchived(false);
    }
  };

  // Load audit trail logs
  const fetchAuditLogs = async () => {
    setLoadingAudit(true);
    try {
      const res = await fetch("/api/audit-trail/logs");
      const data = await res.json();
      setAuditLogs(data || []);
    } catch (e) {
      console.error("Error loading audit logs", e);
    } finally {
      setLoadingAudit(false);
    }
  };

  // Load version history logs
  const fetchVersionHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/version-control/history");
      const data = await res.json();
      setVersionHistory(data || []);
    } catch (e) {
      console.error("Error loading version history", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Load retention policy statistics
  const fetchRetentionStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/retention/statistics");
      const data = await res.json();
      setRetentionStats(data || null);
    } catch (e) {
      console.error("Error loading retention statistics", e);
    } finally {
      setLoadingStats(false);
    }
  };

  // Load system backups
  const fetchBackups = async () => {
    setLoadingBackups(true);
    try {
      const res = await fetch("/api/backups");
      const data = await res.json();
      setBackupsList(data || []);
    } catch (e) {
      console.error("Error loading backups", e);
    } finally {
      setLoadingBackups(false);
    }
  };

  // Trigger loads on activeTab changes
  useEffect(() => {
    if (activeTab === "soft-delete") fetchArchived();
    if (activeTab === "audit" || activeTab === "error-center") {
      fetchAuditLogs();
      setSessionErrorsCount(getSavedErrorLogs().length);
    }
    if (activeTab === "versioning") {
      fetchVersionHistory();
      setItemVersions([]);
      setSelectedEntityId("");
      setV1(null);
      setV2(null);
    }
    if (activeTab === "retention") fetchRetentionStats();
    if (activeTab === "backups") fetchBackups();
  }, [activeTab]);

  // Restore action
  const handleRestoreRecord = async (category: string, id: string) => {
    try {
      setStatusMessage(null);
      const res = await fetch("/api/recovery/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: category,
          id,
          userId: user.id,
          userName: user.name
        })
      });
      const result = await res.json();
      if (res.ok) {
        setStatusMessage({ text: `Record successfully restored and synced into active ledgers!`, isError: false });
        if (onAddNotification) {
          onAddNotification(
            "success", 
            "Data Restored", 
            `Oracle-level restore executed for ${category} ID: ${id}`
          );
        }
        if (onPostActivity) {
          onPostActivity("RESTORE", `Admin initiated restore of ${category} record (ID: ${id})`);
        }
        fetchArchived();
      } else {
        setStatusMessage({ text: result.error || "Failed to restore record.", isError: true });
      }
    } catch (e: any) {
      setStatusMessage({ text: e.message || "Network restore request failed.", isError: true });
    }
  };

  // Dispatch manual system backup
  const handleCreateBackup = async () => {
    setLoadingBackups(true);
    try {
      const res = await fetch("/api/backups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: backupTypeToCreate,
          userId: user.id,
          userName: user.name
        })
      });
      const data = await res.json();
      if (res.ok) {
        if (onAddNotification) {
          onAddNotification("success", "Backup Generated", `Successfully saved ${backupTypeToCreate} system snapshot.`);
        }
        fetchBackups();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBackups(false);
    }
  };

  // Run rollback
  const handleRollback = async (category: string, entityId: string, versionNumber: number) => {
    try {
      setStatusMessage(null);
      const res = await fetch("/api/version-control/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: category,
          entityId,
          versionNumber,
          userId: user.id,
          userName: user.name
        })
      });
      const result = await res.json();
      if (res.ok) {
        setStatusMessage({ text: `Rollback successful! Live ledger record reverted to Version ${versionNumber}.`, isError: false });
        if (onAddNotification) {
          onAddNotification("success", "Version Reverted", `Entity rolled back successfully to version v${versionNumber}.`);
        }
        fetchVersionHistory();
        // Reset state
        setItemVersions([]);
        setSelectedEntityId("");
        setV1(null);
        setV2(null);
      } else {
        setStatusMessage({ text: result.error || "Rollback failed.", isError: true });
      }
    } catch (e: any) {
      setStatusMessage({ text: e.message || "Rollback dispatch error.", isError: true });
    }
  };

  // Select entity for version control comparison
  const handleSelectEntityForVersion = (entityType: string, entityId: string) => {
    setSelectedEntityId(entityId);
    const list = versionHistory.filter(v => v.entityType === entityType && String(v.entityId) === String(entityId));
    // Sort versions cascading down
    list.sort((a, b) => b.versionNumber - a.versionNumber);
    setItemVersions(list);
    
    // Auto preset comparative selections if we have multiple versions
    if (list.length >= 2) {
      setV1(list[0].versionNumber);
      setV2(list[1].versionNumber);
    } else if (list.length === 1) {
      setV1(list[0].versionNumber);
      setV2(null);
    } else {
      setV1(null);
      setV2(null);
    }
  };

  // Build comparison view between two selected version numbers
  const renderComparison = () => {
    if (!v1) return <div className="text-sm text-slate-500 font-mono italic">Select a version from below to preview properties.</div>;
    
    const snap1 = itemVersions.find(v => v.versionNumber === v1);
    const snap2 = v2 ? itemVersions.find(v => v.versionNumber === v2) : null;

    const data1 = snap1 ? snap1.data : {};
    const data2 = snap2 ? snap2.data : {};

    // Get union of keys
    const allKeys = Array.from(new Set([...Object.keys(data1), ...Object.keys(data2)]))
      .filter(k => !["created_at", "updated_at", "version_number", "is_deleted", "deleted_at", "deleted_by", "password"].includes(k));

    return (
      <div className="grid grid-cols-2 gap-4 border border-slate-800 rounded-lg p-4 bg-slate-950/40">
        <div>
          <div className="flex justify-between items-center bg-indigo-950/40 px-3 py-1.5 rounded text-xs font-mono border-b border-indigo-900/30 text-[#00E5FF] mb-3">
            <span>VERSION v{v1}</span>
            <span>{snap1 ? new Date(snap1.updated_at).toLocaleDateString() : ""}</span>
          </div>
          <div className="space-y-1 max-h-60 overflow-y-auto text-xs font-mono">
            {allKeys.map(k => {
              const val = data1[k];
              const altered = snap2 && JSON.stringify(val) !== JSON.stringify(data2[k]);
              return (
                <div key={k} className={`p-1 rounded ${altered ? "bg-amber-950/20 text-amber-200" : "text-slate-300"}`}>
                  <span className="text-slate-500 font-bold">{k}:</span> {val !== undefined ? JSON.stringify(val) : "undefined"}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center bg-slate-900 px-3 py-1.5 rounded text-xs font-mono border-b border-slate-800 text-amber-400 mb-3">
            <span>{snap2 ? `COMPARED VERSION v${v2}` : "NO SECONDARY SELECTION"}</span>
            <span>{snap2 ? new Date(snap2.updated_at).toLocaleDateString() : ""}</span>
          </div>
          <div className="space-y-1 max-h-60 overflow-y-auto text-xs font-mono">
            {snap2 ? (
              allKeys.map(k => {
                const val = data2[k];
                const altered = JSON.stringify(val) !== JSON.stringify(data1[k]);
                return (
                  <div key={k} className={`p-1 rounded ${altered ? "bg-amber-950/20 text-amber-200" : "text-slate-300"}`}>
                    <span className="text-slate-500 font-bold">{k}:</span> {val !== undefined ? JSON.stringify(val) : "undefined"}
                  </div>
                );
              })
            ) : (
              <div className="text-xs text-slate-500 py-6 text-center italic">Choose a baseline compared version from the tree below to perform property level checks.</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Unique list of modified entities available for version audits
  const uniqueVersionedEntities = Array.from(
    new Set(versionHistory.filter(v => v.entityType === selectedEntityCategory).map(v => String(v.entityId)))
  ) as string[];

  return (
    <div id="p8e-recovery-center-layout" className="flex flex-col min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      
      {/* Page Header */}
      <div id="p8e-header" className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-5 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#00E5FF] font-mono flex items-center gap-1.5 mb-1 bg-[#00E5FF]/10 px-2.5 py-1 rounded-full w-max">
            <Lock className="w-3 h-3" /> SECURITY & LEDGER INTEGRITY Suite
          </span>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5 tracking-tight">
            <ShieldCheck className="w-7 h-7 text-[#00E5FF]" /> Enterprise Data Recovery & Audit Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Standard 100% Secure Deletes, Version Control timelines, full Cryptographic Backups, and micro-rollback engines.
          </p>
        </div>

        {/* Global tab swapper */}
        <div className="flex flex-wrap gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg mt-4 md:mt-0 shadow-inner select-none">
          <button
            onClick={() => setActiveTab("soft-delete")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "soft-delete"
                ? "bg-[#00E5FF] text-slate-950 shadow-md font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" /> Recovery Center
          </button>
          
          <button
            onClick={() => setActiveTab("audit")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "audit"
                ? "bg-[#00E5FF] text-slate-950 shadow-md font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Audit Trail Logs
          </button>

          <button
            onClick={() => setActiveTab("versioning")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "versioning"
                ? "bg-[#00E5FF] text-slate-950 shadow-md font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <History className="w-3.5 h-3.5" /> Version History
          </button>

          <button
            onClick={() => setActiveTab("retention")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "retention"
                ? "bg-[#00E5FF] text-slate-950 shadow-md font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <BarChart className="w-3.5 h-3.5" /> Retention Stats
          </button>

          <button
            onClick={() => setActiveTab("backups")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "backups"
                ? "bg-[#00E5FF] text-slate-950 shadow-md font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Backups
          </button>

          <button
            onClick={() => setActiveTab("error-center")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 relative ${
              activeTab === "error-center"
                ? "bg-rose-500 text-white shadow-md font-bold"
                : "text-slate-400 hover:text-rose-450 hover:bg-slate-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-450" />
            <span>System Error Center</span>
            {sessionErrorsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-rose-650 text-[9px] font-extrabold text-white rounded-full animate-bounce">
                {sessionErrorsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Top Banner Alert / Status */}
      {statusMessage && (
        <div className={`p-4 rounded-lg mb-6 border flex items-start gap-3 animate-fade-in ${
          statusMessage.isError 
            ? "bg-red-950/20 border-red-900/50 text-red-200" 
            : "bg-emerald-950/20 border-emerald-900/50 text-emerald-200"
        }`}>
          {statusMessage.isError ? (
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          ) : (
            <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div>
            <h4 className="text-sm font-bold">{statusMessage.isError ? "Operation Error" : "System Synchronized"}</h4>
            <p className="text-xs mt-0.5 text-slate-300">{statusMessage.text}</p>
          </div>
          <button 
            onClick={() => setStatusMessage(null)} 
            className="ml-auto text-xs opacity-60 hover:opacity-100 px-1 font-mono"
          >
            ✕
          </button>
        </div>
      )}

      {/* RENDER ACTIVE MENU WORKSPACES */}

      {/* TAB 1: SOFT DELETE & RECOVERY CENTER */}
      {activeTab === "soft-delete" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Categories Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
                Recovery Category Registry
              </h3>
              <div className="space-y-1">
                {["Product", "Employee", "Vendor", "Customer", "Project", "Meeting", "Decision"].map((cat) => {
                  const count = archivedRecords[cat]?.length || 0;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-3 py-2 text-xs font-medium rounded-md transition-all flex justify-between items-center ${
                        selectedCategory === cat 
                          ? "bg-indigo-950 text-[#00E5FF] font-bold border border-indigo-800/40"
                          : "text-slate-300 hover:bg-slate-800/40"
                      }`}
                    >
                      <span>{cat} Records</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                        count > 0 ? "bg-amber-950/80 text-amber-400" : "bg-slate-800 text-slate-500"
                      }`}>
                        {count} archived
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/50 rounded-lg p-4 text-xs">
              <h4 className="font-bold flex items-center gap-1.5 text-slate-300">
                <Shield className="w-3.5 h-3.5 text-[#00E5FF]" /> Active Protection Rule
              </h4>
              <p className="mt-2 text-slate-400 leading-relaxed">
                Deleting any record translates to standard <strong>Soft Deletes</strong> automatically inside database layers. Standard queries will exclude deleted lists, while audit logs capture recovery states cleanly.
              </p>
            </div>
          </div>

          {/* Archived Records Grid */}
          <div className="lg:col-span-3">
            <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 h-full min-h-[400px] flex flex-col">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h2 className="text-md font-bold text-slate-100 flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-amber-500" /> Soft Deletes Directory — {selectedCategory} ({archivedRecords[selectedCategory]?.length || 0})
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Select a soft deleted record to review metadata properties and trigger safe restore algorithms.
                  </p>
                </div>
                <button 
                  onClick={fetchArchived}
                  disabled={loadingArchived}
                  className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 rounded text-xs transition flex items-center gap-1 text-slate-300"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingArchived ? "animate-spin" : ""}`} /> Reload
                </button>
              </div>

              {loadingArchived ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-500 font-mono text-xs">
                  <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                  Consolidating enterprise deletion tables...
                </div>
              ) : !archivedRecords[selectedCategory] || archivedRecords[selectedCategory].length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 border border-dashed border-slate-800 rounded-lg bg-slate-950/20 text-slate-500 text-center">
                  <Check className="w-10 h-10 text-emerald-500/40 mb-3" />
                  <h4 className="font-bold text-slate-400 text-sm">Perfect Policy Compliance</h4>
                  <p className="text-xs max-w-sm mt-1 text-slate-500">
                    No soft-deleted {selectedCategory} archives currently exist. All live entities are in perfect operating and auditing state.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {archivedRecords[selectedCategory].map((record: any) => (
                    <div 
                      key={record.id} 
                      className="border border-slate-800 hover:border-slate-700 bg-slate-950/30 rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#00E5FF] bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-900/30">
                            ID: {record.id}
                          </span>
                          <span className="text-sm font-semibold text-slate-200">
                            {record.name || record.title || "Unnamed Asset Key"}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1 text-xs font-mono text-slate-400 mt-2">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" /> 
                            <span>Deleted: {record.deleted_at ? new Date(record.deleted_at).toLocaleString() : "Undated"}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-500" />
                            <span>By: {record.deleted_by || "Administrator"}</span>
                          </div>
                          <div className="sm:col-span-2 md:col-span-1 text-slate-300 italic truncate">
                            <span className="text-slate-500 font-bold not-italic">Reason:</span> "{record.deletion_reason || "Direct clean audit delete"}"
                          </div>
                        </div>

                        {/* Extra object context summary */}
                        <div className="mt-2 text-[11px] font-mono text-slate-500 bg-slate-900/30 p-2 rounded">
                          {Object.keys(record)
                            .filter(k => k !== "id" && k !== "name" && k !== "title" && !k.includes("deleted") && !k.includes("created") && !k.includes("updated") && k !== "is_deleted" && k !== "version_number" && k !== "password")
                            .slice(0, 4)
                            .map(k => `${k}: ${JSON.stringify(record[k])}`)
                            .join("  |  ")}
                        </div>
                      </div>

                      <button
                        onClick={() => handleRestoreRecord(selectedCategory, record.id)}
                        className="w-full md:w-auto px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-600 active:bg-indigo-700 text-white rounded font-medium text-xs flex items-center justify-center gap-1.5 transition whitespace-nowrap border border-indigo-500/20"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Restore Record
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* TAB 2: AUDIT TRAIL LOG */}
      {activeTab === "audit" && (
        <div className="space-y-4">
          {/* Main Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl font-sans">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 pb-6 border-b border-slate-800 mb-6">
              <div>
                <span className="text-[10px] text-[#00E5FF] font-extrabold uppercase tracking-widest block font-sans">
                  Enterprise Audit Ledger
                </span>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mt-1">
                  <FileText className="w-5 h-5 text-[#00E5FF]" /> Master Audit Trail Console
                </h2>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed max-w-2xl">
                  Cryptographically secure chronological logs tracking all account mutations, transactions, role alterations, subsystem accesses, and caught runtime failures.
                </p>
              </div>

              {/* Data Export Station */}
              <div className="flex items-center gap-2.5 shrink-0 self-stretch xl:self-auto justify-end">
                <button
                  onClick={() => {
                    const filtered = auditLogs.filter(log => {
                      const s = auditSearch.toLowerCase();
                      const matchesFilter = auditFilter === "ALL" || log.actionType === auditFilter;
                      
                      const moduleVal = (log.module || log.entityType || "").toLowerCase();
                      const matchesModule = auditModuleFilter === "ALL" || moduleVal === auditModuleFilter.toLowerCase();
                      
                      const roleVal = (log.userRole || "").toLowerCase();
                      const matchesRole = auditRoleFilter === "ALL" || roleVal === auditRoleFilter.toLowerCase();
                      
                      const matchesSearch = !s ||
                        (log.id && log.id.toLowerCase().includes(s)) ||
                        (log.entityType && log.entityType.toLowerCase().includes(s)) ||
                        (log.module && log.module.toLowerCase().includes(s)) ||
                        (log.details && log.details.toLowerCase().includes(s)) ||
                        (log.userName && log.userName.toLowerCase().includes(s));
                        
                      return matchesFilter && matchesSearch && matchesModule && matchesRole;
                    });
                    
                    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `nexus_one_audit_trail_export_${Date.now()}.json`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 text-slate-200 text-[11px] font-bold py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  title="Export currently filtered audit logs as JSON structure"
                >
                  <Download className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Export JSON</span>
                </button>

                <button
                  onClick={() => {
                    const filtered = auditLogs.filter(log => {
                      const s = auditSearch.toLowerCase();
                      const matchesFilter = auditFilter === "ALL" || log.actionType === auditFilter;
                      
                      const moduleVal = (log.module || log.entityType || "").toLowerCase();
                      const matchesModule = auditModuleFilter === "ALL" || moduleVal === auditModuleFilter.toLowerCase();
                      
                      const roleVal = (log.userRole || "").toLowerCase();
                      const matchesRole = auditRoleFilter === "ALL" || roleVal === auditRoleFilter.toLowerCase();
                      
                      const matchesSearch = !s ||
                        (log.id && log.id.toLowerCase().includes(s)) ||
                        (log.entityType && log.entityType.toLowerCase().includes(s)) ||
                        (log.module && log.module.toLowerCase().includes(s)) ||
                        (log.details && log.details.toLowerCase().includes(s)) ||
                        (log.userName && log.userName.toLowerCase().includes(s));
                        
                      return matchesFilter && matchesSearch && matchesModule && matchesRole;
                    });
                    
                    const headers = ["Log ID", "Module", "Action", "TRIGGERED BY", "CLEARANCE", "TIMESTAMP", "EVENT DETAILS"];
                    const rows = filtered.map(log => [
                      log.id || "",
                      log.module || log.entityType || "",
                      log.actionType || "",
                      log.userName || "System",
                      log.userRole || "ADMIN",
                      log.created_at ? new Date(log.created_at).toISOString() : "",
                      (log.details || "").replace(/,/g, " ")
                    ]);
                    
                    const csvContent = "data:text/csv;charset=utf-8," 
                      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", `nexus_one_audit_trail_export_${Date.now()}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 text-slate-200 text-[11px] font-bold py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  title="Export currently filtered audit logs as standard CSV ledger"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV</span>
                </button>

                <button 
                  onClick={fetchAuditLogs}
                  disabled={loadingAudit}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-850 p-2 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? "animate-spin text-indigo-400" : ""}`} />
                </button>
              </div>
            </div>

            {/* Filter controls panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-950 border border-slate-850/80 p-4 rounded-xl mb-6">
              {/* Search String */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">
                  Search String
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => {
                      setAuditSearch(e.target.value);
                      setAuditPage(1);
                    }}
                    placeholder="Search context, ID, message..."
                    className="w-full pl-8.5 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>

              {/* Action Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">
                  Primary Action
                </label>
                <div className="relative">
                  <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={auditFilter}
                    onChange={(e) => {
                      setAuditFilter(e.target.value);
                      setAuditPage(1);
                    }}
                    className="w-full pl-8.5 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-[#00E5FF] cursor-pointer appearance-none"
                  >
                    <option value="ALL">ALL EVENTS</option>
                    <option value="CREATE">CREATE</option>
                    <option value="UPDATE">UPDATE</option>
                    <option value="SOFT-DELETE">SOFT-DELETE</option>
                    <option value="RESTORE">RESTORE</option>
                    <option value="CRITICAL_ERROR">CRITICAL_ERROR</option>
                    <option value="ACCESS_CLEARANCE_MUTATION">ROLE_CHANGE</option>
                    <option value="AUTH_SESSION_INIT">LOGIN</option>
                    <option value="AUTH_SESSION_TERM">LOGOUT</option>
                  </select>
                </div>
              </div>

              {/* ERP Module */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">
                  ERP Subsystem
                </label>
                <div className="relative">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={auditModuleFilter}
                    onChange={(e) => {
                      setAuditModuleFilter(e.target.value);
                      setAuditPage(1);
                    }}
                    className="w-full pl-8.5 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-[#00E5FF] cursor-pointer appearance-none"
                  >
                    <option value="ALL">ALL MODULES</option>
                    <option value="Finance">Finance FICO</option>
                    <option value="Account">G/L Account</option>
                    <option value="Journal">Journal Entries</option>
                    <option value="Sales">Sales CRM</option>
                    <option value="Procurement">Procurement</option>
                    <option value="Inventory">Inventory</option>
                    <option value="Production">Production</option>
                    <option value="AI Copilot">AI Copilot</option>
                    <option value="Analytics">Analytics</option>
                    <option value="System">Core System</option>
                  </select>
                </div>
              </div>

              {/* User Roles */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">
                  Security Clearance
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={auditRoleFilter}
                    onChange={(e) => {
                      setAuditRoleFilter(e.target.value);
                      setAuditPage(1);
                    }}
                    className="w-full pl-8.5 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-[#00E5FF] cursor-pointer appearance-none"
                  >
                    <option value="ALL">ALL ROLES</option>
                    <option value="SYS_CEO">SYS_CEO</option>
                    <option value="CFO">CFO</option>
                    <option value="ACCOUNTANT">ACCOUNTANT</option>
                    <option value="AUDITOR">AUDITOR</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sorting control indicator */}
            <div className="flex justify-between items-center bg-slate-950/40 p-3 rounded-lg text-xs font-mono border border-slate-850/50 mb-4 px-4">
              <span className="text-slate-400">
                Click table headers to re-sort dataset dynamically.
              </span>
              <div className="flex items-center gap-4 text-slate-300">
                <span>
                  Sort Key: <strong className="text-indigo-400 uppercase">{auditSortBy}</strong>
                </span>
                <span>
                  Order: <strong className="text-indigo-400 uppercase">{auditSortOrder}</strong>
                </span>
              </div>
            </div>

            {/* Logs Table */}
            {loadingAudit ? (
              <div className="py-24 text-center text-slate-500 font-mono text-xs">
                <RefreshCw className="w-8 h-8 text-[#00E5FF] animate-spin mx-auto mb-4" />
                Aggregating active ledger audit trails...
              </div>
            ) : (
              (() => {
                // Apply sorting & filtering
                const sortedAndFiltered = auditLogs
                  .filter(log => {
                    const s = auditSearch.toLowerCase();
                    const matchesAction = auditFilter === "ALL" || log.actionType === auditFilter;
                    
                    const moduleVal = (log.module || log.entityType || "").toLowerCase();
                    const matchesModule = auditModuleFilter === "ALL" || moduleVal === auditModuleFilter.toLowerCase();
                    
                    const roleVal = (log.userRole || "").toLowerCase();
                    const matchesRole = auditRoleFilter === "ALL" || roleVal === auditRoleFilter.toLowerCase();
                    
                    const matchesSearch = !s ||
                      (log.id && log.id.toLowerCase().includes(s)) ||
                      (log.entityType && log.entityType.toLowerCase().includes(s)) ||
                      (log.module && log.module.toLowerCase().includes(s)) ||
                      (log.details && log.details.toLowerCase().includes(s)) ||
                      (log.userName && log.userName.toLowerCase().includes(s));
                      
                    return matchesAction && matchesSearch && matchesModule && matchesRole;
                  })
                  .sort((a, b) => {
                    let valA = a[auditSortBy] || "";
                    let valB = b[auditSortBy] || "";

                    if (auditSortBy === "created_at") {
                      valA = a.created_at || a.timestamp || "";
                      valB = b.created_at || b.timestamp || "";
                    } else if (auditSortBy === "module") {
                      valA = a.module || a.entityType || "";
                      valB = b.module || b.entityType || "";
                    }

                    if (typeof valA === "string") {
                      return auditSortOrder === "asc"
                        ? valA.localeCompare(valB)
                        : valB.localeCompare(valA);
                    } else {
                      return auditSortOrder === "asc"
                        ? (valA > valB ? 1 : -1)
                        : (valB > valA ? 1 : -1);
                    }
                  });

                const totalItems = sortedAndFiltered.length;
                const totalPages = Math.ceil(totalItems / auditPageSize) || 1;
                
                // Keep page within bounds
                const currentPage = Math.min(auditPage, totalPages);
                const paginated = sortedAndFiltered.slice((currentPage - 1) * auditPageSize, currentPage * auditPageSize);

                if (totalItems === 0) {
                  return (
                    <div className="p-16 text-center text-slate-500 font-mono italic bg-slate-950/20 border border-slate-850 rounded-xl">
                      No matching audit entities registered matching current parameters.
                    </div>
                  );
                }

                const handleSortToggle = (field: string) => {
                  if (auditSortBy === field) {
                    setAuditSortOrder(auditSortOrder === "asc" ? "desc" : "asc");
                  } else {
                    setAuditSortBy(field);
                    setAuditSortOrder("desc");
                  }
                  setAuditPage(1);
                };

                return (
                  <div className="space-y-4">
                    <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/35">
                      <table className="w-full text-left text-xs font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-slate-850 text-slate-400 font-extrabold uppercase bg-slate-950/80">
                            <th className="p-4.5 cursor-pointer hover:bg-slate-900 transition-colors select-none" onClick={() => handleSortToggle("id")}>
                              <div className="flex items-center gap-1">
                                <span>LOG ID</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th className="p-4.5 cursor-pointer hover:bg-slate-900 transition-colors select-none" onClick={() => handleSortToggle("module")}>
                              <div className="flex items-center gap-1">
                                <span>ERP SUBMODULE</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th className="p-4.5 cursor-pointer hover:bg-slate-900 transition-colors select-none" onClick={() => handleSortToggle("actionType")}>
                              <div className="flex items-center gap-1">
                                <span>ACTION</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th className="p-4.5">EVENT NARRATIVE</th>
                            <th className="p-4.5 cursor-pointer hover:bg-slate-900 transition-colors select-none" onClick={() => handleSortToggle("userName")}>
                              <div className="flex items-center gap-1">
                                <span>OPERATOR</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                            <th className="p-4.5 cursor-pointer hover:bg-slate-900 transition-colors select-none" onClick={() => handleSortToggle("created_at")}>
                              <div className="flex items-center gap-1">
                                <span>TIMESTAMP (UTC)</span>
                                <ArrowUpDown className="w-3 h-3 text-slate-500" />
                              </div>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-855/40 text-slate-300">
                          {paginated.map((log) => {
                            const modName = log.module || log.entityType || "System";
                            
                            return (
                              <tr key={log.id} className="hover:bg-slate-900/40 transition-all">
                                <td className="p-4 text-[#00E5FF] font-extrabold tracking-wider">{log.id}</td>
                                <td className="p-4">
                                  <span className="bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wide">
                                    {modName}
                                  </span>
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded text-[9px] font-extrabold tracking-wider uppercase border ${
                                    log.actionType === "CREATE" ? "bg-emerald-950/40 text-emerald-300 border-emerald-900/30" :
                                    log.actionType === "CRITICAL_ERROR" ? "bg-rose-950/40 text-rose-300 border-rose-900/35 animate-pulse" :
                                    log.actionType === "SOFT-DELETE" ? "bg-amber-950/40 text-amber-300 border-amber-900/30" :
                                    log.actionType === "ROLE_CHANGE" || log.actionType === "ACCESS_CLEARANCE_MUTATION" ? "bg-indigo-950/40 text-indigo-300 border-indigo-900/30" :
                                    "bg-slate-900 text-slate-400 border-slate-800/60"
                                  }`}>
                                    {log.actionType === "ACCESS_CLEARANCE_MUTATION" ? "ROLE_CHANGE" : log.actionType}
                                  </span>
                                </td>
                                <td className="p-4 text-slate-200 font-sans text-xs max-w-md whitespace-normal leading-relaxed">
                                  {log.details}
                                </td>
                                <td className="p-4">
                                  <div className="space-y-0.5">
                                    <div className="font-bold text-slate-200">{log.userName || "System"}</div>
                                    <div className="text-[10px] text-slate-500 font-semibold tracking-wider font-sans uppercase">
                                      {log.userRole || "GUEST"}
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-slate-500 text-[11px]">
                                  {log.created_at ? new Date(log.created_at).toLocaleString() : ""}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Station */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-950/70 border border-slate-850 p-4 rounded-xl">
                      <div className="text-xs text-slate-450 text-slate-450 font-mono">
                        Showing results <strong>{((currentPage - 1) * auditPageSize) + 1} - {Math.min(currentPage * auditPageSize, totalItems)}</strong> out of <strong>{totalItems}</strong> entries
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                          <span>Show:</span>
                          <select
                            value={auditPageSize}
                            onChange={(e) => {
                              setAuditPageSize(Number(e.target.value));
                              setAuditPage(1);
                            }}
                            className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs focus:outline-none"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5 select-none font-mono">
                          <button
                            onClick={() => setAuditPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded disabled:opacity-30 disabled:hover:text-slate-400 cursor-pointer disabled:cursor-not-allowed transition"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs text-slate-300">
                            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                          </span>
                          <button
                            onClick={() => setAuditPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded disabled:opacity-30 disabled:hover:text-slate-400 cursor-pointer disabled:cursor-not-allowed transition"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* TAB FOR SYSTEM ERROR LOGS */}
      {activeTab === "error-center" && (
        <div className="space-y-6">
          {/* STATS BENTO BOARD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* CARD 1: Total Errors */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-rose-500/5 to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">
                  Exception Captures
                </span>
                <div className="p-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/15 rounded-lg shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold tracking-tight text-white mb-1.5">
                {auditLogs.filter(e => e.actionType === "CRITICAL_ERROR").length}
              </div>
              <p className="text-[10px] text-slate-500 leading-normal font-sans">
                Runtime crashes shielded across entire multi-tenant ERP surface.
              </p>
            </div>

            {/* CARD 2: Shield Rate */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/5 to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">
                  Page Isolation Rate
                </span>
                <div className="p-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-lg shrink-0">
                  <Check className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold tracking-tight text-emerald-450 text-emerald-450 mb-1.5">
                100.0%
              </div>
              <p className="text-[10px] text-slate-500 leading-normal font-sans">
                Whitescreen blockades actively maintained since server genesis.
              </p>
            </div>

            {/* CARD 3: Current Shield Status */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-indigo-500/5 to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">
                  Shielding status
                </span>
                <div className="relative flex h-2 w-2 mt-1.5 mr-1 bg-[#00E5FF] rounded-full">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E5FF] opacity-75"></span>
                </div>
              </div>
              <div className="text-xs font-extrabold tracking-widest text-[#00E5FF] font-mono mb-1 mt-1.5 uppercase bg-[#00E5FF]/10 py-1 px-2.5 rounded border border-[#00E5FF]/15 max-w-fit flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-[#00E5FF]" /> ACTIVE_SHIELD
              </div>
              <p className="text-[10px] text-slate-505 text-slate-400 mt-2 font-sans">
                React boundaries actively logging state contexts centrally.
              </p>
            </div>

            {/* CARD 4: Most Volatile Subsystem */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              {/* Calculate most volatile */}
              {(() => {
                const errorLogs = auditLogs.filter(e => e.actionType === "CRITICAL_ERROR");
                const counts: Record<string, number> = {};
                errorLogs.forEach(e => {
                  const name = e.module || "System";
                  counts[name] = (counts[name] || 0) + 1;
                });
                
                let maxModule = "NONE";
                let maxCount = 0;
                Object.keys(counts).forEach(k => {
                  if (counts[k] > maxCount) {
                    maxCount = counts[k];
                    maxModule = k;
                  }
                });

                return (
                  <>
                    <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-[#00E5FF]/5 to-transparent pointer-events-none" />
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">
                        Most Volatile Space
                      </span>
                      <div className="p-1.5 bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/15 rounded-lg shrink-0">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-lg font-bold tracking-tight text-white mb-1.5 truncate uppercase">
                      {maxModule} <span className="text-slate-500 font-mono text-xs">({maxCount}x)</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal font-sans">
                      Clearance sector experiencing elevated exception metrics.
                    </p>
                  </>
                );
              })()}
            </div>
          </div>

          {/* INTERACTIVE CRASH TEST PIPELINE */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-bl from-rose-500/5 to-transparent pointer-events-none" />
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" /> Interactive Crash Simulator Testbed
            </h3>
            <p className="text-xs text-slate-450 text-slate-400 leading-relaxed max-w-xl mb-5">
              Confirm alignment compliance by simulating isolated component exclusions. Select which ERP subsystem to trigger a fatal exception in. The React Boundary will catch and prevent a white-screen crash.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {[
                { name: "Finance FICO", triggerId: "Finance" },
                { name: "Sales CRM", triggerId: "Sales" },
                { name: "Procurement Portal", triggerId: "Procurement" },
                { name: "Supply Inventory", triggerId: "Inventory" },
                { name: "Production Planning", triggerId: "Production" },
                { name: "AI Copilot Module", triggerId: "AI Copilot" }
              ].map((pill) => (
                <button
                  key={pill.triggerId}
                  onClick={() => {
                    const c = confirm(`Simulate a fatal crash within the ${pill.name} module?`);
                    if (c) {
                      setSimulateSection(pill.triggerId);
                      sessionStorage.setItem("nexus_crash_trigger", pill.triggerId.toLowerCase());
                      onPostActivity?.("EXCEPTION_MUTATION_TRIG", `Dispatched synthetic exception simulation event within clearances area: ${pill.name}`);
                    }
                  }}
                  className="bg-slate-950 hover:bg-rose-950/20 border border-slate-800 hover:border-rose-900/50 text-slate-300 hover:text-rose-300 font-mono text-[10px] font-extrabold px-3 py-2 rounded-lg cursor-pointer transition flex items-center gap-1"
                >
                  <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />
                  <span>Crash {pill.triggerId}</span>
                </button>
              ))}
            </div>

            {simulateSection && (
              <div className="mt-4 p-4.5 bg-rose-950/20 border border-rose-900/40 text-rose-300 rounded-xl max-w-2xl font-mono text-[11px] space-y-2 relative animate-fade-in">
                <span className="font-bold block text-rose-455 text-rose-400 flex items-center gap-1.5 uppercase">
                  <span className="relative flex h-2 w-2 bg-rose-500 rounded-full">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
                  </span>
                  Simulated Exception Loaded
                </span>
                <p className="text-xs text-slate-300 leading-relaxed mt-1 text-slate-400">
                  You have successfully armed a mock crash in <strong className="font-extrabold text-blue-400 text-slate-200 uppercase">[{simulateSection}]</strong>. Navigate to the main tab menu, toggle the active view to <strong className="text-white text-rose-300 uppercase">"{simulateSection}"</strong> to trigger the error live!
                </p>
                <button
                  onClick={() => setSimulateSection("")}
                  className="text-slate-400 hover:text-white underline cursor-pointer text-[10px] block font-bold"
                >
                  Disarm Simulation
                </button>
              </div>
            )}
          </div>

          {/* ACTIVE CRASHES RECORD */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800 mb-6 font-sans">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" /> Isolated Exception Logs
                </h3>
                <p className="text-xs text-slate-450 text-slate-400 mt-1">
                  Active diagnostic records captured and saved securely across this device session.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    clearSavedErrorLogs();
                    setSessionErrorsCount(0);
                    onPostActivity?.("CLEAR_SESSION_FAILURE_LOGS", "Manually flushed physical browser exception buffers.");
                  }}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-rose-400 font-bold font-mono text-[10px] py-1.5 px-3 rounded-lg cursor-pointer transition flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear Cached History
                </button>
              </div>
            </div>

            {(() => {
              const errorsList = auditLogs.filter(e => e.actionType === "CRITICAL_ERROR");

              if (errorsList.length === 0) {
                return (
                  <div className="p-16 text-center text-slate-500 font-mono italic bg-slate-950/20 border border-slate-850 rounded-xl text-xs">
                    No active isolated system errors caught. Complete tranquility online.
                  </div>
                );
              }

              return (
                <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/40">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-850 text-slate-400 font-extrabold uppercase bg-slate-950/60">
                        <th className="p-4">ERROR BLOCK ID</th>
                        <th className="p-4">VOLATILE SECTOR</th>
                        <th className="p-4">CRITICAL EXCEPTION NARRATIVE</th>
                        <th className="p-4">TRIGGER ENCOUNTER</th>
                        <th className="p-4">CAPSULE CLEARANCE</th>
                        <th className="p-4">AUDIT TIMESTAMP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850/45 text-slate-300">
                      {errorsList.map((err, idx) => {
                        // Extract error ID dynamically from message details "Crashed with [ID: ...] Msg: ..."
                        const detailsStr = err.details || "";
                        const idMatch = detailsStr.match(/\[ID:\s*([^\]]+)\]/i);
                        const extractedId = idMatch ? idMatch[1] : `ERR-${idx}-91A`;
                        const sanitizedMsg = detailsStr.split("Msg:")?.[1]?.trim() || detailsStr;

                        return (
                          <tr key={err.id} className="hover:bg-slate-900/35 transition-all">
                            <td className="p-4 text-rose-455 text-rose-400 font-extrabold tracking-widest">{extractedId}</td>
                            <td className="p-4">
                              <span className="bg-rose-950/40 text-rose-300 border border-rose-900/40 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                                {err.module || "UNKNOWN"}
                              </span>
                            </td>
                            <td className="p-4 font-sans text-xs max-w-sm whitespace-normal text-slate-200">
                              {sanitizedMsg}
                            </td>
                            <td className="p-4 font-bold text-slate-300">{err.userName || "System Operator"}</td>
                            <td className="p-4 font-bold">
                              <span className="text-slate-450 text-slate-400 text-[10px] uppercase font-bold bg-slate-900 px-2 py-0.5 rounded">
                                {err.userRole || "GUEST"}
                              </span>
                            </td>
                            <td className="p-4 text-slate-500 text-[11px]">{new Date(err.created_at).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>
      )}


      {/* TAB 3: VERSION CONTROL timeline & ROLLBACK */}
      {activeTab === "versioning" && (
        <div id="p8-version-control" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Entity & Revision Registry Selectors */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
                1. Select Category & Entity ID
              </h3>
              
              <div className="flex bg-slate-950 p-1 rounded border border-slate-850 mb-4">
                {["Product", "Employee", "Customer", "Vendor", "Project"].map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedEntityCategory(cat);
                      setItemVersions([]);
                      setSelectedEntityId("");
                    }}
                    className={`flex-1 text-center py-1 rounded text-xs font-medium transition-all ${
                      selectedEntityCategory === cat
                        ? "bg-indigo-950 text-[#00E5FF] font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {loadingHistory ? (
                <div className="text-xs text-slate-500 text-center py-6 font-mono">Consolidating ledger delta nodes...</div>
              ) : uniqueVersionedEntities.length === 0 ? (
                <div className="text-xs text-slate-500 py-6 text-center italic">No revisions captured for {selectedEntityCategory} yet. Trigger modifications to build the timeline ledger.</div>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {uniqueVersionedEntities.map((entId) => {
                    const firstMatch = versionHistory.find(v => v.entityType === selectedEntityCategory && String(v.entityId) === String(entId));
                    const vCount = versionHistory.filter(v => v.entityType === selectedEntityCategory && String(v.entityId) === String(entId)).length;
                    
                    return (
                      <button
                        key={entId}
                        onClick={() => handleSelectEntityForVersion(selectedEntityCategory, entId)}
                        className={`w-full text-left px-3 py-2 text-xs font-medium rounded-md transition-all flex justify-between items-center border ${
                          selectedEntityId === entId 
                            ? "bg-indigo-950/60 border-indigo-700/50 text-indigo-200" 
                            : "bg-slate-950/30 border-slate-850 text-slate-300 hover:bg-slate-800/40"
                        }`}
                      >
                        <div className="space-y-0.5 truncate">
                          <span className="font-mono text-[10px] text-[#00E5FF] uppercase block">ID: {entId}</span>
                          <span className="font-semibold truncate block">
                            {firstMatch?.data?.name || firstMatch?.data?.title || `${selectedEntityCategory} Item`}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 bg-slate-800/80 text-[10px] rounded-full text-slate-400 font-mono">
                          v{vCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {selectedEntityId && itemVersions.length > 0 && (
              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
                  2. Select Comparative Revisions
                </h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block font-mono">BASELINE VERSION (V1)</label>
                    <select
                      value={v1 || ""}
                      onChange={(e) => setV1(Number(e.target.value))}
                      className="w-full mt-1 px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-slate-200"
                    >
                      {itemVersions.map(v => (
                        <option key={v.versionNumber} value={v.versionNumber}>Version v{v.versionNumber} ({new Date(v.updated_at).toLocaleDateString()})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block font-mono">COMPARED BASE (V2)</label>
                    <select
                      value={v2 || ""}
                      onChange={(e) => setV2(e.target.value ? Number(e.target.value) : null)}
                      className="w-full mt-1 px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-slate-200"
                    >
                      <option value="">-- No Comparison --</option>
                      {itemVersions.map(v => (
                        <option key={v.versionNumber} value={v.versionNumber} disabled={v.versionNumber === v1}>
                          Version v{v.versionNumber} ({new Date(v.updated_at).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Differential & Rollback Console */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-lg h-full flex flex-col">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 mb-4 gap-2">
                <div>
                  <h2 className="text-md font-bold text-slate-100 flex items-center gap-2">
                    <History className="w-4 h-4 text-[#00E5FF]" /> Ledger Revision Timelines & Differentials
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Select an ID on the left menu to display comparative timelines, changes and restore active records immediately.
                  </p>
                </div>
                
                {selectedEntityId && v1 && (
                  <button
                    onClick={() => handleRollback(selectedEntityCategory, selectedEntityId, v1)}
                    className="p-1.5 px-3 bg-[#00E5FF] hover:bg-cyan-400 text-slate-950 rounded font-bold text-xs transition flex items-center gap-1 shadow"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Revert to Version v{v1}
                  </button>
                )}
              </div>

              {!selectedEntityId ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500 italic text-xs">
                  <History className="w-8 h-8 text-indigo-500/30 mb-3 animate-pulse" />
                  Select an audit node on the left dashboard to populate comparative properties.
                </div>
              ) : (
                <div className="space-y-4 flex-1 flex flex-col">
                  {/* JSON DIFF COMPONENT */}
                  {renderComparison()}

                  {/* Active timeline tree summary list */}
                  <div className="bg-slate-950/30 border border-slate-850 p-4 rounded-lg">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">
                      Complete Ledger Timeline Nodes
                    </h3>
                    
                    <div className="space-y-3 max-h-44 overflow-y-auto pr-1">
                      {itemVersions.map((v) => (
                        <div key={v.versionNumber} className="flex items-start gap-3 text-xs border-l-2 border-indigo-600/30 pl-4 py-1 relative">
                          <span className="w-2.5 h-2.5 bg-[#00E5FF] rounded-full absolute -left-[6px] top-1.5 shadow" />
                          <div className="flex-1">
                            <div className="flex justify-between items-center font-mono">
                              <span className="font-bold text-[#00E5FF]">Version v{v.versionNumber}</span>
                              <span className="text-slate-500">{new Date(v.updated_at).toLocaleString()}</span>
                            </div>
                            <p className="text-slate-300 mt-0.5">{v.changeReason || "No statement specified"}</p>
                            <p className="text-slate-500 text-[10px] font-mono mt-0.5">Committed By: {v.userName} ({v.updated_by})</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* TAB 4: DATA RETENTION STATS */}
      {activeTab === "retention" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Statistics summary row */}
          {loadingStats ? (
            <div className="py-20 text-center text-slate-500 font-mono text-xs">Generating statistics indicators...</div>
          ) : !retentionStats ? (
            <div className="text-center p-10 italic">Failed to calculate retention statistics.</div>
          ) : (
            <div className="space-y-6">
              
              {/* Stat Bento cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg flex items-center gap-3">
                  <div className="p-3 bg-indigo-950 rounded-full text-[#00E5FF]">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Policy Compliance</span>
                    <h3 className="text-sm font-bold text-slate-200 mt-0.5">{retentionStats.policyCompliance}</h3>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg flex items-center gap-3">
                  <div className="p-3 bg-purple-950 rounded-full text-purple-400">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Data Retention Cycle</span>
                    <h3 className="text-sm font-bold text-slate-200 mt-0.5">{retentionStats.retentionCycle}</h3>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg flex items-center gap-3">
                  <div className="p-3 bg-emerald-950/80 rounded-full text-emerald-400">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Consolidated Active</span>
                    <h3 className="text-xl font-bold text-slate-200 font-mono mt-0.5">{retentionStats.totalActive}</h3>
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg flex items-center gap-3">
                  <div className="p-3 bg-red-950/80 rounded-full text-red-400">
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Consolidated Soft-Delete</span>
                    <h3 className="text-xl font-bold text-slate-200 font-mono mt-0.5">{retentionStats.totalDeleted}</h3>
                  </div>
                </div>
              </div>

              {/* Graphical Category ledger table */}
              <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-lg">
                <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5">
                  <BarChart className="w-4 h-4 text-[#00E5FF]" /> Ledger Densities & Retention Efficiencies
                </h3>
                
                <div className="space-y-4">
                  {retentionStats.categories.map((cat: any) => (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="font-bold text-slate-300">{cat.name} Directory Ledgers</span>
                        <span className="text-slate-400">
                          Active: <strong>{cat.active}</strong> | Archived: <strong>{cat.deleted}</strong>  ({cat.efficacy}% operating density)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded bg-slate-950 overflow-hidden flex">
                        <div 
                          className="h-full bg-indigo-500 rounded-l" 
                          style={{ width: `${cat.total > 0 ? (cat.active / cat.total) * 100 : 100}%` }}
                        />
                        <div 
                          className="h-full bg-amber-500 rounded-r" 
                          style={{ width: `${cat.total > 0 ? (cat.deleted / cat.total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Explanatory Policy Documentation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-400">
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-lg leading-relaxed space-y-2">
                  <h4 className="font-bold text-slate-200">Legal Hold Standard Rules (SOX/GDPR)</h4>
                  <p>
                    All finance and corporate ledger parameters operate standard <strong>Write Once Read Many (WORM)</strong> soft-del boundaries. No inventory ledger, customer metadata file, or corporate employee contract records are hard or permanently purged on disk.
                  </p>
                  <p>
                    A maximum threshold of 7 years operates recursively prior to standard cryptographic hashing of old backup nodes.
                  </p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-lg leading-relaxed space-y-2">
                  <h4 className="font-bold text-slate-200">Cryptographic Rollback Safety Standards</h4>
                  <p>
                    Any transaction item reverted or overwritten creates an instantaneous <strong>Ledger Node Snap</strong> cataloged above inside the Version Control panel. AI boardroom models are dynamically kept updated with structural schema histories to maintain strategic decision coherence.
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>
      )}


      {/* TAB 5: BACKUP MANAGEMENT */}
      {activeTab === "backups" && (
        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-lg">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 mb-4 gap-3">
              <div>
                <h2 className="text-md font-bold text-slate-100 flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#00E5FF]" /> Ledger Backups & Archival Monitor
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Daily, Weekly, and Monthly automatic off-site corporate ledger backups and dynamic manual exports.
                </p>
              </div>

              {/* Dispatch Controls */}
              <div className="flex bg-slate-950 p-1 rounded border border-slate-800 items-center gap-2">
                <select
                  value={backupTypeToCreate}
                  onChange={(e) => setBackupTypeToCreate(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 font-mono p-1 border-none focus:outline-none"
                >
                  <option value="DAILY">Daily Backup</option>
                  <option value="WEEKLY">Weekly Backup</option>
                  <option value="MONTHLY">Monthly Backup</option>
                </select>
                
                <button
                  onClick={handleCreateBackup}
                  disabled={loadingBackups}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-bold font-mono text-white transition flex items-center gap-1 shrink-0"
                >
                  <Download className="w-3 h-3" /> Execute manual snap
                </button>
              </div>
            </div>

            {loadingBackups ? (
              <div className="py-20 text-center text-slate-500 font-mono text-xs">
                <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                Formatting offsite disk blocks...
              </div>
            ) : backupsList.length === 0 ? (
              <div className="p-12 text-center text-slate-500 italic font-mono">No backups registered. Dispatch a manual backup above to initiate disk logs.</div>
            ) : (
              <div className="space-y-3">
                {backupsList.map((backup) => (
                  <div key={backup.id} className="p-3.5 bg-slate-950/30 border border-slate-850 hover:border-slate-800 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition text-xs font-mono">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          backup.type === "DAILY" ? "bg-cyan-950 text-cyan-300 border border-cyan-900/50" :
                          backup.type === "WEEKLY" ? "bg-purple-950 text-purple-300 border border-purple-900/50" :
                          "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/20"
                        }`}>
                          {backup.type}
                        </span>
                        <span className="font-bold text-slate-200">{backup.name}</span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-505 text-slate-400">
                        <span>ID: <strong className="text-indigo-400">{backup.id}</strong></span>
                        <span>Size: <strong>{(backup.sizeBytes / 1000).toFixed(1)} KB</strong></span>
                        <span>Date: <strong>{new Date(backup.created_at).toLocaleString()}</strong></span>
                        <span className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-500 font-mono block">Signature: {backup.checksum}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto md:ml-0 text-xs font-bold text-emerald-400 bg-emerald-950/20 px-3 py-1 rounded border border-emerald-900/40">
                      <Check className="w-3.5 h-3.5" /> SECURE_LEDGER
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
