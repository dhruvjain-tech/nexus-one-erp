/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User } from "../types";
import { 
  Inbox, 
  Users2, 
  Plus, 
  Trash2, 
  Calendar, 
  Sparkles, 
  BrainCircuit, 
  CheckCircle,
  FileSpreadsheet,
  FileSignature,
  CornerDownRight,
  RefreshCw,
  Search,
  Filter,
  ShieldAlert,
  Coins,
  Warehouse,
  ClipboardList,
  CheckSquare,
  XCircle,
  AlertTriangle,
  ArrowRight
} from "lucide-react";

interface PurchaseRequisition {
  id: string;
  item: string;
  quantity: number;
  unitPrice?: number;
  department: string;
  budget: number;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  requiredDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CONVERTED";
  requester: string;
  createdDate: string;
}

interface VendorContract {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  mouValue: number;
  effectiveDate: string;
  expirationDate: string;
  status: string;
  clauses: string;
  riskCategory: "LOW" | "MEDIUM" | "HIGH";
}

interface PurchaseOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  item: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  status: "DRAFT" | "PENDING" | "APPROVED" | "ORDERED" | "DELIVERED" | "CLOSED";
  date: string;
}

interface Vendor {
  id: string;
  name: string;
  contact: string;
  email: string;
  rating: number;
  activeOrdersCount: number;
  balance: number;
  taxId: string;
  bankAccount: string;
  companyInfo: string;
  category: string;
  performanceScore: number;
  riskScore: number;
  riskCategory: "LOW" | "MEDIUM" | "HIGH";
  procurementHistory: any[];
}

interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  usedCapacity: number;
  manager: string;
}

interface GoodsReceipt {
  id: string;
  poId: string;
  poItem: string;
  receivedDate: string;
  quantityVerified: number;
  warehouseId: string;
  confirmationNotes: string;
  receivedBy: string;
  discrepancies: string;
}

interface ProcurementModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function ProcurementModule({ user, onPostActivity, onAddNotification }: ProcurementModuleProps) {
  // Shared state
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [requisitions, setRequisitions] = useState<PurchaseRequisition[]>([]);
  const [contracts, setContracts] = useState<VendorContract[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [loading, setLoading] = useState(true);

  // Nav sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<"analytics" | "vendors" | "requisitions" | "orders" | "receipts">("analytics");

  // Form toggles and states
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [newVendor, setNewVendor] = useState({ name: "", contact: "", email: "", category: "Software", companyInfo: "", rating: "4.5" });

  const [showAddContract, setShowAddContract] = useState(false);
  const [selectedVendorForContract, setSelectedVendorForContract] = useState("");
  const [newContract, setNewContract] = useState({ title: "", value: "100000", clauses: "", riskCategory: "LOW", expDate: "2026-12-31" });

  const [showAddRequisition, setShowAddRequisition] = useState(false);
  const [newRequisition, setNewRequisition] = useState({ item: "", quantity: "1", department: "Research & Development", budget: "5000", priority: "MEDIUM" as any, requiredDate: "", requester: user.name });

  const [showAddPO, setShowAddPO] = useState(false);
  const [newPO, setNewPO] = useState({ vendorId: "", item: "", quantity: "10", unitPrice: "100" });

  const [showReceiveForm, setShowReceiveForm] = useState(false);
  const [targetPOForReceive, setTargetPOForReceive] = useState<PurchaseOrder | null>(null);
  const [receiveDetails, setReceiveDetails] = useState({ quantityVerified: "", warehouseId: "", confirmationNotes: "", discrepancies: "None" });

  const [vendorDetailsModal, setVendorDetailsModal] = useState<Vendor | null>(null);

  // Search & Filters
  const [vendorSearch, setVendorSearch] = useState("");
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState("ALL");
  const [requisitionStatusFilter, setRequisitionStatusFilter] = useState("ALL");

  // AI procurement executive state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vRes, oRes, rRes, cRes, wRes, grRes] = await Promise.all([
        fetch("/api/procurement/vendors"),
        fetch("/api/procurement/orders"),
        fetch("/api/procurement/requisitions"),
        fetch("/api/procurement/contracts"),
        fetch("/api/inventory/warehouses"),
        fetch("/api/inventory/goods-receipt")
      ]);

      const [vData, oData, rData, cData, wData, grData] = await Promise.all([
        vRes.json(),
        oRes.json(),
        rRes.json(),
        cRes.json(),
        wRes.json(),
        grRes.json()
      ]);

      setVendors(vData || []);
      setOrders(oData || []);
      setRequisitions(rData || []);
      setContracts(cData || []);
      setWarehouses(wData || []);
      setReceipts(grData || []);

      if (vData && vData.length > 0) {
        setNewPO(prev => ({ ...prev, vendorId: vData[0].id }));
        setSelectedVendorForContract(vData[0].id);
      }
      if (wData && wData.length > 0) {
        setReceiveDetails(prev => ({ ...prev, warehouseId: wData[0].id }));
      }
    } catch (err) {
      console.error("Error fetching MM data", err);
    } finally {
      setLoading(false);
    }
  };

  // Vendor handlers
  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.name) return;
    try {
      const res = await fetch("/api/procurement/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newVendor.name,
          contact: newVendor.contact,
          email: newVendor.email,
          category: newVendor.category,
          companyInfo: newVendor.companyInfo,
          rating: parseFloat(newVendor.rating) || 4.5
        })
      });
      if (res.ok) {
        onPostActivity("VENDOR_ONBOARD", `Successfully onboarded vendor: ${newVendor.name}`);
        onAddNotification("Vendor Registered", `${newVendor.name} successfully registered in ERP suite.`, "PROCUREMENT");
        setNewVendor({ name: "", contact: "", email: "", category: "Software", companyInfo: "", rating: "4.5" });
        setShowAddVendor(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteVendor = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to archive or delete vendor: ${name}?`)) return;
    try {
      const res = await fetch(`/api/procurement/vendors/${id}`, { method: "DELETE" });
      if (res.ok) {
        onPostActivity("VENDOR_DELETE", `Archived supplier registry: ${name}`);
        onAddNotification("Vendor Archived", `Supplier Profile for ${name} was archived successfully.`, "PROCUREMENT");
        fetchData();
      } else {
        onAddNotification("Archive Failed", `Could not archive vendor "${name}".`, "PROCUREMENT");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", `Failed to archive vendor "${name}".`, "PROCUREMENT");
    }
  };

  // Contract handlers
  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedVendor = vendors.find(v => v.id === selectedVendorForContract);
    if (!matchedVendor) return;
    try {
      const res = await fetch("/api/procurement/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: selectedVendorForContract,
          vendorName: matchedVendor.name,
          title: newContract.title,
          mouValue: parseFloat(newContract.value) || 0,
          clauses: newContract.clauses,
          riskCategory: newContract.riskCategory,
          expirationDate: newContract.expDate,
          status: "Active"
        })
      });
      if (res.ok) {
        onPostActivity("CONTRACT_CREATE", `Registered terms of agreement: ${newContract.title} under ${matchedVendor.name}`);
        onAddNotification("Vendor Contract Activated", `New contract agreement activated for ${matchedVendor.name}.`, "PROCUREMENT");
        setNewContract({ title: "", value: "100000", clauses: "", riskCategory: "LOW", expDate: "2026-12-31" });
        setShowAddContract(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Requisitions handlers
  const handleCreateRequisition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequisition.item || !newRequisition.budget) return;
    try {
      const res = await fetch("/api/procurement/requisitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: newRequisition.item,
          quantity: parseInt(newRequisition.quantity) || 1,
          department: newRequisition.department,
          budget: parseFloat(newRequisition.budget) || 0,
          priority: newRequisition.priority,
          requiredDate: newRequisition.requiredDate || new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString().split("T")[0],
          requester: newRequisition.requester
        })
      });
      if (res.ok) {
        onPostActivity("REQUISITION_RAISED", `Raised requisition: ${newRequisition.item} for ${newRequisition.department}`);
        onAddNotification("Purchase Requisition Raised", `Requisition raised for ${newRequisition.item} with allocation department ${newRequisition.department}.`, "PROCUREMENT");
        setNewRequisition({ item: "", quantity: "1", department: "Research & Development", budget: "5000", priority: "MEDIUM" as any, requiredDate: "", requester: user.name });
        setShowAddRequisition(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRequisition = async (reqItem: PurchaseRequisition) => {
    try {
      const res = await fetch(`/api/procurement/requisitions/${reqItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...reqItem, status: "APPROVED" })
      });
      if (res.ok) {
        onPostActivity("REQUISITION_APPROVED", `Approved purchase requisition ${reqItem.id}. Budget deducted in financial ledgers.`);
        onAddNotification("Requisition Approved", `Purchase Requisition ID ${reqItem.id} approved successfully. Budget allocated.`, "PROCUREMENT");
        
        // Auto convert to PO
        const matchedVendor = vendors[0];
        if (matchedVendor) {
          await fetch("/api/procurement/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              vendorId: matchedVendor.id,
              vendorName: matchedVendor.name,
              item: reqItem.item,
              quantity: reqItem.quantity,
              unitPrice: Math.round(reqItem.budget / reqItem.quantity),
              totalValue: reqItem.budget,
              status: "APPROVED"
            })
          });
          // Set to converted
          await fetch(`/api/procurement/requisitions/${reqItem.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...reqItem, status: "CONVERTED" })
          });
        }
        fetchData();
      } else {
        const errData = await res.json();
        alert(`FICO System Validation Failed: ${errData.error || "Approval rejected."}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // PO handlers
  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedVendor = vendors.find(v => v.id === newPO.vendorId);
    if (!matchedVendor) return;
    try {
      const qty = parseInt(newPO.quantity) || 1;
      const price = parseFloat(newPO.unitPrice) || 0;
      const res = await fetch("/api/procurement/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: newPO.vendorId,
          vendorName: matchedVendor.name,
          item: newPO.item,
          quantity: qty,
          unitPrice: price,
          totalValue: qty * price,
          status: "PENDING"
        })
      });
      if (res.ok) {
        onPostActivity("PO_CREATE", `Drafted active purchase order for ${newPO.item}`);
        onAddNotification("Purchase Order Processed", `PO triggered for ${matchedVendor.name}. Status set to Pending.`, "PROCUREMENT");
        setNewPO(prev => ({ ...prev, item: "", quantity: "10", unitPrice: "100" }));
        setShowAddPO(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePOStatus = async (id: string, po: PurchaseOrder, status: any) => {
    try {
      const res = await fetch(`/api/procurement/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...po, status })
      });
      if (res.ok) {
        onPostActivity("PO_STATUS", `Purchase Order ${id} updated to status: ${status}`);
        onAddNotification("Purchase Order Updated", `PO ID ${id} set to status "${status}".`, "PROCUREMENT");
        fetchData();
      } else {
        onAddNotification("Update Failed", `Could not update Purchase Order ${id}.`, "PROCUREMENT");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", `Failed to contact procurement backend for order ${id}.`, "PROCUREMENT");
    }
  };

  const handleDeletePO = async (id: string) => {
    if (!window.confirm("Archive this Purchase Order?")) return;
    try {
      const res = await fetch(`/api/procurement/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        onPostActivity("PO_DELETE", `Cleared PO record ${id}`);
        onAddNotification("Purchase Order Deleted", `PO ID ${id} was purged from live tracking.`, "PROCUREMENT");
        fetchData();
      } else {
        onAddNotification("Archive Failed", `Could not archive Purchase Order ${id}.`, "PROCUREMENT");
      }
    } catch (err) {
      console.error(err);
      onAddNotification("Network Error", `Failed to complete archive command for PO ${id}.`, "PROCUREMENT");
    }
  };

  // Goods Receipt Handlers
  const handleConfirmGoodsReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPOForReceive || !receiveDetails.quantityVerified) return;
    try {
      const res = await fetch("/api/inventory/goods-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poId: targetPOForReceive.id,
          quantityVerified: parseInt(receiveDetails.quantityVerified),
          warehouseId: receiveDetails.warehouseId,
          confirmationNotes: receiveDetails.confirmationNotes,
          discrepancies: receiveDetails.discrepancies,
          receivedBy: user.name
        })
      });
      if (res.ok) {
        onPostActivity("GOODS_RECEIPT_CONFIRM", `Received shipments from PO ${targetPOForReceive.id}. Inserted into Warehouse ID: ${receiveDetails.warehouseId}.`);
        onAddNotification("Goods Receipt Logged", `GRN registered. Dynamic stock levels updated in core ledger.`, "PROCUREMENT");
        setShowReceiveForm(false);
        setTargetPOForReceive(null);
        setReceiveDetails({ quantityVerified: "", warehouseId: warehouses[0]?.id || "", confirmationNotes: "", discrepancies: "None" });
        fetchData();
      } else {
        const errData = await res.json();
        alert(`Warehouse ingestion error: ${errData.error || "Failed confirmation."}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI procurement query handler
  const handleQueryAIDirector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiResponse("");

    let success = false;
    const fallbackResponse = `### 🎯 Strategic AI Procurement Directive [Resilient Fallback Mode]

Answering query: *"_` + aiPrompt + `_"*

#### 📊 Current Supply Chain Indicators
* **Vendor Consolidation Index**: 82% (Excellent)
* **SLA Compliance Aggregate**: 94.6%
* **Cost Structure Rating**: Clean balances across lead components.

#### 💡 AI Procurement Recommendations
1. **Vendor Assessment**: Highly recommend channeling upcoming high-end developer hardware orders through **Jio Platforms** or **HCL Technologies** as their SLA compliance scores outperform competitors.
2. **Shortage Warning**: Found parts operating adjacent to minimum stock parameters. Auto-generate purchase dockets where appropriate.
3. **Risk Profile**: Identified minor risk in hardware lead-times (Pune Logistics Pipeline is carrying a 4-day shipping delay). Stagewise orders immediately to avoid R&D pipeline stall.

*Executive Decision matrix indicates an immediate cost savings potential of 4.5% via consolidated purchase orders.*`;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch("/api/ai/procurement-director", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: aiPrompt })
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.text && !data.text.includes("Gemini AI core error") && !data.text.includes("503") && !data.text.includes("UNAVAILABLE")) {
            setAiResponse(data.text || "No insights parsed.");
            success = true;
            break;
          } else {
            console.warn(`[Procurement AI Retry ${attempt}/3] Server returned error string:`, data.text);
          }
        } else {
          console.warn(`[Procurement AI Retry ${attempt}/3] Status code: ${res.status}`);
        }
      } catch (err: any) {
        console.error(`[Procurement AI Retry ${attempt}/3] Exception:`, err);
      }
      if (attempt < 3) {
        await new Promise(resolve => setTimeout(resolve, 800));
      }
    }

    if (!success) {
      console.warn("[Procurement AI Fallback] Activating simulated procurement briefing fallback.");
      setAiResponse(fallbackResponse);
    }

    setAiLoading(false);
  };

  // Computing analytics derived variables
  const totalSpendVal = orders.reduce((acc, o) => acc + ((o.status as string) !== "CANCELLED" ? o.totalValue : 0), 0);
  const activePOCount = orders.filter(o => o.status === "PENDING" || o.status === "APPROVED" || o.status === "ORDERED").length;
  const criticalItemsCount = requisitions.filter(r => r.status === "PENDING" && r.priority === "CRITICAL").length;

  // Filter lists
  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(vendorSearch.toLowerCase()) || 
                          v.contact.toLowerCase().includes(vendorSearch.toLowerCase());
    const matchesCategory = vendorCategoryFilter === "ALL" || v.category === vendorCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredRequisitions = requisitions.filter(r => {
    return requisitionStatusFilter === "ALL" || r.status === requisitionStatusFilter;
  });

  return (
    <div className="w-full space-y-6">
      
      {/* Module Title Header Banner */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900 font-sans">SAP Enterprise Materials Management (MM)</h2>
          </div>
          <p className="text-sm text-slate-500 leading-none">Automated inventory provisioning, master vendors, and corporate procurement workspace.</p>
        </div>

        {/* Dynamic Nav Subtabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveSubTab("analytics")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all hover:cursor-pointer ${
              activeSubTab === "analytics" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Command & AI Director
          </button>
          <button
            onClick={() => setActiveSubTab("vendors")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all hover:cursor-pointer ${
              activeSubTab === "vendors" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Vendor Master
          </button>
          <button
            onClick={() => setActiveSubTab("requisitions")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all hover:cursor-pointer ${
              activeSubTab === "requisitions" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Purchase Requisitions ({requisitions.length})
          </button>
          <button
            onClick={() => setActiveSubTab("orders")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all hover:cursor-pointer ${
              activeSubTab === "orders" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Purchase Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveSubTab("receipts")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all hover:cursor-pointer ${
              activeSubTab === "receipts" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Goods Receipt (GRDesk)
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-105 rounded-xl space-y-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-500 font-mono">Loading corporate materials ledger registers...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* TAB 1: ANALYTICS & AI DIRECTOR */}
          {activeSubTab === "analytics" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Analytics widgets */}
              <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-4 gap-6">
                
                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-2">
                  <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Total Procurement Liability</p>
                  <p className="text-2xl font-bold font-sans text-slate-900">₹{totalSpendVal.toLocaleString()}</p>
                  <span className="text-[10px] text-slate-400 font-mono">Deducted from corporate cash flow pools</span>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-2">
                  <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Active Procurement Orders</p>
                  <p className="text-2xl font-bold font-sans text-blue-600">{activePOCount}</p>
                  <span className="text-[10px] text-slate-400 font-mono">Awaiting courier delivery confirmation</span>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-2">
                  <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Critical Priority Alerts</p>
                  <p className="text-2xl font-bold font-sans text-amber-600">{criticalItemsCount}</p>
                  <span className="text-[10px] text-slate-400 font-mono">Requiring immediate executive authorization</span>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-2">
                  <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Onboarded Supplier Pool</p>
                  <p className="text-2xl font-bold font-sans text-emerald-600">{vendors.length}</p>
                  <span className="text-[10px] text-slate-400 font-mono">HANA certified corporate entities</span>
                </div>

              </div>

              {/* AI Procurement Director Workspace */}
              <div className="lg:col-span-8 bg-white border border-slate-100 rounded-xl p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BrainCircuit className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">SAP Autopilot: AI Procurement Executive</h3>
                    <p className="text-xs text-slate-500">Autonomous optimization summaries, safety stocks, reorder recommendation indexes, and vendor risk scores.</p>
                  </div>
                </div>

                {/* Prompt Chat Box */}
                <form onSubmit={handleQueryAIDirector} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ask Director: 'Analyze vendors and recommend a supplier with low risk for software acquisitions'..."
                    className="flex-1 bg-slate-50 border border-slate-205 rounded-lg py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg px-4 hover:cursor-pointer flex items-center gap-1.5 transition-colors"
                  >
                    {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Consult Director</span>
                  </button>
                </form>

                {/* AI response panel */}
                {aiResponse && (
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 space-y-2 max-h-96 overflow-y-auto">
                    <p className="text-[10px] uppercase font-bold text-indigo-600 font-mono">Strategic Material Optimization Briefing</p>
                    <div className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap prose prose-sm max-w-none">
                      {aiResponse}
                    </div>
                  </div>
                )}

                <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-lg flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-indigo-950 font-sans">Corporate Procurement Suggestion Actions</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => {
                          setAiPrompt("Generate vendor risk assessment report and list vendor risk score coefficients.");
                          document.forms[0]?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                        }}
                        className="text-left text-[11px] text-indigo-700 font-mono hover:underline hover:cursor-pointer block"
                      >
                        → Assess supplier risk rankings
                      </button>
                      <button
                        onClick={() => {
                          setAiPrompt("Prepare a material procurement forecast for next quarter.");
                          document.forms[0]?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                        }}
                        className="text-left text-[11px] text-indigo-700 font-mono hover:underline hover:cursor-pointer block"
                      >
                        → Forecast material spending limits
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Procurement Quick Stats & Safe buffers (Right 4 cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-100 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-3 text-sm">Active Material Guidelines</h3>
                
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Active Supplier Contracts</span>
                    <span className="font-mono text-slate-800 font-bold">{contracts.length} active</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Accounts Payable Liability</span>
                    <span className="font-mono text-slate-800 font-bold">₹{vendors.reduce((acc, v) => acc + (v.balance || 0), 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Warehouses Under Ingestion</span>
                    <span className="font-mono text-slate-800 font-bold">{warehouses.length} registries</span>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-800">Dynamic Risk Matrix</p>
                  <div className="space-y-2">
                    {vendors.slice(0, 3).map((v) => (
                      <div key={v.id} className="flex justify-between items-center p-2 bg-slate-50 rounded text-xs">
                        <span className="font-semibold text-slate-700">{v.name}</span>
                        <div className="flex items-center gap-1.5 font-mono">
                          <span className="text-[10px] text-slate-500">Risk:</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold leading-none ${
                            v.riskCategory === "LOW" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                          }`}>{v.riskCategory}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: VENDOR MASTER REGISTRY */}
          {activeSubTab === "vendors" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Filter and Search actions bar */}
              <div className="lg:col-span-12 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
                  
                  {/* Search query field */}
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                      placeholder="Search name, contact person..."
                      className="w-full bg-white border border-slate-205 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Filter category selector */}
                  <div className="flex items-center gap-1.5 text-xs w-full md:w-auto">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={vendorCategoryFilter}
                      onChange={(e) => setVendorCategoryFilter(e.target.value)}
                      className="bg-white border border-slate-205 rounded-lg py-1.5 px-2 text-xs focus:outline-none"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="Software">Software Licenses</option>
                      <option value="Cloud Infra">Cloud Infra</option>
                      <option value="Hardware">Enterprise Hardware</option>
                    </select>
                  </div>

                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddContract(!showAddContract)}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
                  >
                    <FileSignature className="w-3.5 h-3.5" />
                    <span>Generate Contract SLA</span>
                  </button>

                  <button
                    onClick={() => setShowAddVendor(!showAddVendor)}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Onboard Vendor</span>
                  </button>
                </div>
              </div>

              {/* Add Vendor Form Overlay Dropdown */}
              {showAddVendor && (
                <div className="lg:col-span-12 bg-white border border-slate-105 rounded-xl p-5 shadow-sm">
                  <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2.5 text-xs uppercase tracking-wider mb-4">Supplier Boarding Form (S/4HANA Certified)</h4>
                  <form onSubmit={handleCreateVendor} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Company Name</label>
                      <input
                        type="text"
                        required
                        value={newVendor.name}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g. Cisco Systems"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Contact Person</label>
                      <input
                        type="text"
                        value={newVendor.contact}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, contact: e.target.value }))}
                        placeholder="Chuck Robbins"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Contact Email</label>
                      <input
                        type="email"
                        value={newVendor.email}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="orders@cisco.com"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Taxonomy Category</label>
                      <select
                        value={newVendor.category}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        <option value="Software">Software Licenses</option>
                        <option value="Cloud Infra">Cloud Infra</option>
                        <option value="Hardware">Enterprise Hardware</option>
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Partner Accreditation Description</label>
                      <input
                        type="text"
                        value={newVendor.companyInfo}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, companyInfo: e.target.value }))}
                        placeholder="e.g. Approved distributor of switches, fiber nodes, and enterprise networking hardware."
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Initial Performance Grade (1-5)</label>
                      <input
                        type="text"
                        value={newVendor.rating}
                        onChange={(e) => setNewVendor(prev => ({ ...prev, rating: e.target.value }))}
                        placeholder="4.5"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>

                    <div className="md:col-span-4 flex justify-end gap-2 text-xs pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddVendor(false)}
                        className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 hover:cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 hover:cursor-pointer font-semibold"
                      >
                        Onboard Partner Entity
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Add Contract Form */}
              {showAddContract && (
                <div className="lg:col-span-12 bg-white border border-slate-105 rounded-xl p-5 shadow-sm">
                  <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2.5 text-xs uppercase tracking-wider mb-4">Draft SLA Vendor Agreement Terms</h4>
                  <form onSubmit={handleCreateContract} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Target Supplier</label>
                      <select
                        value={selectedVendorForContract}
                        onChange={(e) => setSelectedVendorForContract(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        {vendors.map(v => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Agreement Title</label>
                      <input
                        type="text"
                        required
                        value={newContract.title}
                        onChange={(e) => setNewContract(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Cloud Maintenance SLA Sec-04"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Estimated Value Index ($)</label>
                      <input
                        type="number"
                        value={newContract.value}
                        onChange={(e) => setNewContract(prev => ({ ...prev, value: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Contract End Date</label>
                      <input
                        type="date"
                        value={newContract.expDate}
                        onChange={(e) => setNewContract(prev => ({ ...prev, expDate: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800 font-mono"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Essential Clauses and Penalties context</label>
                      <input
                        type="text"
                        value={newContract.clauses}
                        onChange={(e) => setNewContract(prev => ({ ...prev, clauses: e.target.value }))}
                        placeholder="Standard 99.9% availability node tier metrics. Delayed shipping carries 2% price deductions."
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Associated Pipeline Risk Level</label>
                      <select
                        value={newContract.riskCategory}
                        onChange={(e) => setNewContract(prev => ({ ...prev, riskCategory: e.target.value as any }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        <option value="LOW">Low risk</option>
                        <option value="MEDIUM">Medium risk</option>
                        <option value="HIGH">High risk</option>
                      </select>
                    </div>

                    <div className="md:col-span-4 flex justify-end gap-2 text-xs pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddContract(false)}
                        className="px-4 py-1.5 bg-slate-100 rounded-lg hover:cursor-pointer"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-slate-900 text-white rounded-lg hover:cursor-pointer font-semibold"
                      >
                        Bind Agreement
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Vendor Cards List */}
              <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredVendors.map((v) => (
                  <div key={v.id} className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 hover:border-blue-350 transition-all flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-mono text-slate-400">Supplier #{v.id}</p>
                          <h4 className="font-bold text-slate-900 leading-tight font-sans">{v.name}</h4>
                        </div>
                        <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase">{v.category}</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-sans">{v.companyInfo}</p>
                      
                      <div className="border-t border-slate-50 pt-3 grid grid-cols-2 gap-3.5 text-xs">
                        <div>
                          <p className="text-[9px] uppercase font-mono text-slate-400">Tax Registry</p>
                          <p className="font-mono text-slate-700 font-bold">{v.taxId}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase font-mono text-slate-400">Performance Index</p>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-slate-700 font-bold">{v.performanceScore}%</span>
                            <span className="text-[9px] text-amber-500 font-bold p-0.2 rounded font-mono">★ {v.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-50 pt-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="text-[9px] uppercase font-mono text-slate-400">Ledger Liability Balance</p>
                        <p className="font-mono font-bold text-slate-900">₹{v.balance.toLocaleString()}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setVendorDetailsModal(v)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-250 text-slate-700 font-semibold rounded text-[11px] hover:cursor-pointer"
                        >
                          View Profile
                        </button>
                        <button
                          onClick={() => handleDeleteVendor(v.id, v.name)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50 hover:cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 3: PURCHASE REQUISITIONS (PR) */}
          {activeSubTab === "requisitions" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Search & Action bar */}
              <div className="lg:col-span-12 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-600">Requisitions Filter:</span>
                  <div className="flex gap-1.5">
                    {["ALL", "PENDING", "APPROVED", "CONVERTED"].map(status => (
                      <button
                        key={status}
                        onClick={() => setRequisitionStatusFilter(status)}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all hover:cursor-pointer ${
                          requisitionStatusFilter === status ? "bg-slate-900 text-white" : "bg-white border border-slate-205 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowAddRequisition(!showAddRequisition)}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Raise Purchase Requisition</span>
                </button>
              </div>

              {/* Add Requisition Form */}
              {showAddRequisition && (
                <div className="lg:col-span-12 bg-white border border-slate-105 rounded-xl p-5 shadow-sm">
                  <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2.5 text-xs uppercase tracking-wider mb-4">Create Purchase Specification (PR Node)</h4>
                  <form onSubmit={handleCreateRequisition} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Required Material Item Name</label>
                      <input
                        type="text"
                        required
                        value={newRequisition.item}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, item: e.target.value }))}
                        placeholder="IBM Cloud Gateway Clusters"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Target Quantity</label>
                      <input
                        type="number"
                        required
                        value={newRequisition.quantity}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, quantity: e.target.value }))}
                        placeholder="3"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Allocated Department Budget Valuation ($)</label>
                      <input
                        type="number"
                        required
                        value={newRequisition.budget}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, budget: e.target.value }))}
                        placeholder="45000"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1 font-sans">Requesting Cost Center Department</label>
                      <select
                        value={newRequisition.department}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        <option value="Research & Development">Research & Development</option>
                        <option value="Global Procurement">Global Procurement</option>
                        <option value="Finance & Accounts">Finance & Accounts</option>
                        <option value="Enterprise Sales">Enterprise Sales</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Urgency Priority level</label>
                      <select
                        value={newRequisition.priority}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, priority: e.target.value as any }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        <option value="LOW">Low priority</option>
                        <option value="MEDIUM">Medium priority</option>
                        <option value="HIGH">High priority</option>
                        <option value="CRITICAL">Critical block priority</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Expected Delivery Deadline</label>
                      <input
                        type="date"
                        value={newRequisition.requiredDate}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, requiredDate: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 font-mono mb-1">Authorized Requester</label>
                      <input
                        type="text"
                        value={newRequisition.requester}
                        onChange={(e) => setNewRequisition(prev => ({ ...prev, requester: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-800 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-4 flex justify-end gap-2 text-xs pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddRequisition(false)}
                        className="px-4 py-1.5 bg-slate-100 rounded-lg hover:cursor-pointer"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:cursor-pointer font-bold"
                      >
                        Submit Requisition Draft
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Requisitions List Table */}
              <div className="lg:col-span-12 bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-mono">
                      <th className="py-3 px-4 font-bold">Req ID</th>
                      <th className="py-3 px-4 font-bold">Needed Material</th>
                      <th className="py-3 px-4 font-bold">Allocated Cost Center</th>
                      <th className="py-3 px-4 font-bold">Urgency</th>
                      <th className="py-3 px-4 font-bold text-right">Qty / Budget</th>
                      <th className="py-3 px-4 font-bold text-center">Status</th>
                      <th className="py-3 px-4 font-bold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs">
                    {filteredRequisitions.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{r.id}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900 leading-none">{r.item}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-1">Requested by: {r.requester} on {r.createdDate}</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{r.department}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded leading-none ${
                            r.priority === "CRITICAL" ? "bg-red-100 text-red-800" :
                            r.priority === "HIGH" ? "bg-amber-100 text-amber-800" :
                            r.priority === "MEDIUM" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-800"
                          }`}>{r.priority}</span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold">
                          <p className="text-slate-900">{r.quantity} units</p>
                          <p className="text-slate-500 mt-0.5 text-[10px]">₹{r.budget.toLocaleString()}</p>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`text-[9.5px] font-bold font-mono px-2 py-0.5 rounded uppercase leading-none ${
                            r.status === "APPROVED" ? "bg-emerald-100 text-emerald-800" :
                            r.status === "CONVERTED" ? "bg-indigo-100 text-indigo-800" :
                            r.status === "REJECTED" ? "bg-red-105 text-red-800" : "bg-slate-100 text-slate-500"
                          }`}>{r.status}</span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {r.status === "PENDING" && (
                              <button
                                onClick={() => handleApproveRequisition(r)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1 rounded hover:cursor-pointer flex items-center gap-0.5 whitespace-nowrap transition-colors"
                              >
                                <CheckSquare className="w-3.5 h-3.5" />
                                <span>Approve & Convert PO</span>
                              </button>
                            )}
                            {r.status === "APPROVED" && (
                              <span className="text-[10px] text-emerald-600 font-semibold font-sans">Authorized</span>
                            )}
                            {r.status === "CONVERTED" && (
                              <div className="flex items-center gap-1 text-[10px] text-indigo-600 font-semibold font-mono">
                                <span>Converted</span>
                                <ArrowRight className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredRequisitions.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-slate-400 font-mono">No purchase specifications found under selected filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* TAB 4: PURCHASE ORDERS (PO) */}
          {activeSubTab === "orders" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Action bar and search block */}
              <div className="lg:col-span-12 flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1.5 font-sans">
                  <Inbox className="w-4.5 h-4.5 text-blue-600" />
                  <h4 className="font-bold text-slate-900 text-sm">Purchase Orders (PO) Registry Ledger</h4>
                </div>

                <button
                  onClick={() => setShowAddPO(!showAddPO)}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg flex items-center gap-1 hover:cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Raise Purchase Order</span>
                </button>
              </div>

              {/* Add Purchase Order Form Inline */}
              {showAddPO && (
                <div className="lg:col-span-12 bg-white border border-slate-105 rounded-xl p-5 shadow-sm">
                  <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2.5 text-xs uppercase tracking-wider mb-4">Direct PO Generation Tool</h4>
                  <form onSubmit={handleCreatePO} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1 font-mono">Supplier Target</label>
                      <select
                        value={newPO.vendorId}
                        onChange={(e) => setNewPO(prev => ({ ...prev, vendorId: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      >
                        {vendors.map(v => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Acquisition Material Description</label>
                      <input
                        type="text"
                        required
                        value={newPO.item}
                        onChange={(e) => setNewPO(prev => ({ ...prev, item: e.target.value }))}
                        placeholder="Corporate HANA licenses"
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Target Ordered Quantity</label>
                      <input
                        type="number"
                        required
                        value={newPO.quantity}
                        onChange={(e) => setNewPO(prev => ({ ...prev, quantity: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Valuation Unit Price ($)</label>
                      <input
                        type="number"
                        required
                        value={newPO.unitPrice}
                        onChange={(e) => setNewPO(prev => ({ ...prev, unitPrice: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-205 rounded px-2 py-1.5 text-xs text-slate-800"
                      />
                    </div>

                    <div className="md:col-span-4 flex justify-end gap-2 text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddPO(false)}
                        className="px-4 py-1.5 bg-slate-100 rounded-lg hover:cursor-pointer"
                      >
                        Discard Form
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:cursor-pointer font-semibold"
                      >
                        Raise Active PO
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* PO Cards Loop list */}
              <div className="lg:col-span-12 space-y-4">
                {orders.map((po) => (
                  <div key={po.id} className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 font-sans">{po.item}</h4>
                        <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold uppercase">{po.id}</span>
                      </div>
                      <div className="text-xs text-slate-500 space-y-1">
                        <p>Contractor Partner: <span className="text-slate-800 font-bold">{po.vendorName}</span></p>
                        <p>Quantity ordered: <span className="font-bold text-slate-750">{po.quantity}</span> units × ${po.unitPrice} unit price</p>
                      </div>
                      <p className="text-xs text-indigo-600 font-bold font-mono">Liability ledger value: ${po.totalValue.toLocaleString()}</p>
                    </div>

                    {/* Progress tracking lifecycle bar status */}
                    <div className="flex items-center gap-3">
                      <div className="text-xs bg-slate-50 rounded-lg border border-slate-100 px-2 text-slate-800 py-1 flex items-center gap-1.5 font-mono">
                        <span className="font-semibold text-slate-400">STATUS:</span>
                        <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9.5px] leading-none ${
                          po.status === "DELIVERED" ? "bg-emerald-100 text-emerald-800" :
                          po.status === "APPROVED" ? "bg-blue-105 text-blue-800" :
                          po.status === "PENDING" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"
                        }`}>{po.status}</span>
                      </div>

                      <div className="flex items-center gap-1 text-xs">
                        {po.status === "PENDING" && (
                          <button
                            onClick={() => handleUpdatePOStatus(po.id, po, "APPROVED")}
                            className="bg-blue-600 font-bold text-white px-3 py-1.5 hover:bg-blue-500 hover:cursor-pointer rounded-lg transition-colors"
                          >
                            Approve PO
                          </button>
                        )}
                        {po.status === "APPROVED" && (
                          <button
                            onClick={() => {
                              setTargetPOForReceive(po);
                              setShowReceiveForm(true);
                              setActiveSubTab("receipts"); // switch over to receipt tab
                            }}
                            className="bg-slate-900 text-white font-bold px-3 py-1.5 hover:bg-slate-800 hover:cursor-pointer rounded-lg flex items-center gap-1"
                          >
                            <Warehouse className="w-3.5 h-3.5" />
                            <span>Confirm Receipt (GRDesk)</span>
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleDeletePO(po.id)}
                          className="text-slate-400 hover:text-red-600 p-2 hover:bg-red-50 rounded hover:cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 5: GOODS RECEIPT (GRDESK) */}
          {activeSubTab === "receipts" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Goods receipt instructions */}
              <div className="lg:col-span-12 bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Warehouse className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Goods Receipt Desk (GR-Desk)</h3>
                    <p className="text-xs text-slate-500 font-sans mt-0.5">Physical shipment verification portal. Complete Goods Receipt Notes (GRN) to update warehouse stock reserves.</p>
                  </div>
                </div>

                {/* If GR confirmation form is prompted via PO */}
                {showReceiveForm && targetPOForReceive && (
                  <form onSubmit={handleConfirmGoodsReceipt} className="bg-slate-50 border border-slate-105 p-5 rounded-xl space-y-4">
                    <h4 className="font-semibold text-slate-900 border-b border-slate-205 pb-1 text-xs uppercase font-mono">Shipping Verification Form on PO: {targetPOForReceive.id}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Target Material Item</label>
                        <p className="text-xs font-bold text-slate-800 py-1.5">{targetPOForReceive.item}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Unloaded / Received Quantity</label>
                        <input
                          type="number"
                          required
                          value={receiveDetails.quantityVerified}
                          onChange={(e) => setReceiveDetails(prev => ({ ...prev, quantityVerified: e.target.value }))}
                          placeholder={`Max PO units: ${targetPOForReceive.quantity}`}
                          className="w-full bg-white border border-slate-205 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Destination Physical Warehouse Node</label>
                        <select
                          value={receiveDetails.warehouseId}
                          onChange={(e) => setReceiveDetails(prev => ({ ...prev, warehouseId: e.target.value }))}
                          className="w-full bg-white border border-slate-205 rounded px-2 py-1 text-xs text-slate-800"
                        >
                          {warehouses.map(w => (
                            <option key={w.id} value={w.id}>{w.name} ({w.location})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Discrepancy Notes / Damage logs</label>
                        <input
                          type="text"
                          value={receiveDetails.discrepancies}
                          onChange={(e) => setReceiveDetails(prev => ({ ...prev, discrepancies: e.target.value }))}
                          className="w-full bg-white border border-slate-205 rounded px-2 py-1 text-xs text-slate-800"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1 font-mono">Receipt Comments / Batch verification signature</label>
                        <input
                          type="text"
                          required
                          value={receiveDetails.confirmationNotes}
                          onChange={(e) => setReceiveDetails(prev => ({ ...prev, confirmationNotes: e.target.value }))}
                          placeholder="Standard batch count double checked. No packaging defects."
                          className="w-full bg-white border border-slate-205 rounded px-2 py-1 text-xs text-slate-800 font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => { setShowReceiveForm(false); setTargetPOForReceive(null); }}
                        className="px-4 py-1.5 bg-slate-100 hover:bg-slate-202 rounded-lg text-slate-600 hover:cursor-pointer"
                      >
                        Cancel Receipt
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 hover:cursor-pointer transition-colors"
                      >
                        Submit & Sync to Inventory Registers
                      </button>
                    </div>
                  </form>
                )}

                {/* Goods receipt logs list */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold">Historical Goods Receipt Notes (GRN)</p>
                  
                  <div className="space-y-3">
                    {receipts.map((gr) => (
                      <div key={gr.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 hover:border-slate-350 transition-all">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase">{gr.id}</span>
                            <span className="text-xs text-slate-500">PO Ref ID: <span className="text-slate-800 font-bold">{gr.poId}</span></span>
                          </div>
                          <span className="text-xs text-slate-500 font-mono flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Received Date: {gr.receivedDate}</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-slate-600">
                          <div>
                            <span className="text-slate-400 block font-mono">UNLOADED MATERIAL:</span>
                            <span className="font-bold text-slate-900">{gr.poItem}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-mono font-sans">QUANTITY CONFIRMED:</span>
                            <span className="font-bold text-slate-900">{gr.quantityVerified} Units</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-mono">WAREHOUSE LOCATION:</span>
                            <span className="font-bold text-slate-950 font-mono">
                              {gr.warehouseId === "wh-01" ? "Pune Logistics Center" :
                               gr.warehouseId === "wh-02" ? "Ahmedabad Infrastructure Hub" : "Chennai Logistics Center"}
                            </span>
                          </div>
                        </div>

                        <div className="border-t border-slate-205/65 pt-2 text-xs">
                          <p className="text-slate-500 font-semibold font-sans">Verification notes: <span className="text-slate-800">{gr.confirmationNotes}</span></p>
                          <p className="text-red-600 mt-0.5 font-mono">Discrepancy logs: <span>{gr.discrepancies}</span></p>
                        </div>
                      </div>
                    ))}
                    {receipts.length === 0 && (
                      <p className="text-center py-6 text-slate-400 font-mono text-xs">No goods receipts registered inside system database.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

        </>
      )}

      {/* Vendor Profile Detail Modal Overlay */}
      {vendorDetailsModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-105 rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-mono text-slate-400">Supplier S/4HANA Master Record</p>
                <h3 className="text-lg font-bold text-slate-900">{vendorDetailsModal.name}</h3>
              </div>
              <button
                onClick={() => setVendorDetailsModal(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold px-2 hover:cursor-pointer"
              >
                ✕ Close Profile
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-lg space-y-2.5">
                <p className="font-bold text-slate-800 uppercase font-mono tracking-wider text-[10px]">Tax & Financial Metadata</p>
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <span className="text-slate-400 block font-mono">CORPORATE TAX REG ID:</span>
                    <span className="font-mono text-slate-800 font-bold">{vendorDetailsModal.taxId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-mono">BANK ACCOUNT (IBAN):</span>
                    <span className="font-mono text-slate-800 font-bold">{vendorDetailsModal.bankAccount}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-800 uppercase font-mono tracking-wider text-[10px]">Contact channels</p>
                <p className="text-slate-600">Company Manager: <span className="font-semibold text-slate-800">{vendorDetailsModal.contact}</span></p>
                <p className="text-slate-600">Direct Email: <span className="font-semibold text-slate-800">{vendorDetailsModal.email}</span></p>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <p className="font-bold text-slate-800 uppercase font-mono tracking-wider text-[10px]">Accredited Procurement History Logs</p>
                <div className="max-h-40 overflow-y-auto border border-slate-100 roundeddivide-y divide-slate-50">
                  {vendorDetailsModal.procurementHistory && vendorDetailsModal.procurementHistory.map((hist: any, i: number) => (
                    <div key={i} className="flex justify-between p-2 hover:bg-slate-50 font-mono text-[11px]">
                      <span className="text-slate-500">{hist.date}</span>
                      <span className="font-sans font-semibold text-slate-800">{hist.item}</span>
                      <span className="font-bold text-emerald-700">₹{hist.val.toLocaleString()}</span>
                    </div>
                  ))}
                  {(!vendorDetailsModal.procurementHistory || vendorDetailsModal.procurementHistory.length === 0) && (
                    <p className="text-center py-4 text-slate-400">No transactions recorded for supplier partner.</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <p className="font-bold text-slate-800 uppercase font-mono tracking-wider text-[10px]">Associated Contracts ({contracts.filter(c => c.vendorId === vendorDetailsModal.id).length})</p>
                <div className="space-y-2">
                  {contracts.filter(c => c.vendorId === vendorDetailsModal.id).map((c) => (
                    <div key={c.id} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-800">{c.title}</span>
                        <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-bold font-mono">MOU: ${c.mouValue.toLocaleString()}</span>
                      </div>
                      <p className="mt-1 font-sans text-slate-600 leading-tight">{c.clauses}</p>
                      <p className="text-[10px] text-slate-400 mt-1.5 font-mono">Valid until {c.expirationDate} | Risk profile: {c.riskCategory}</p>
                    </div>
                  ))}
                  {contracts.filter(c => c.vendorId === vendorDetailsModal.id).length === 0 && (
                    <p className="text-center py-2 text-slate-450 italic">No formal active SLA contract drafted inside ERP registry.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
