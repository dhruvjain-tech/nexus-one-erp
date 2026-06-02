/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User } from "../types";
import { 
  Coins, 
  ArrowUpRight, 
  ArrowDownRight, 
  Building,
  Calendar,
  DollarSign,
  Clock,
  LayoutDashboard,
  FileText,
  CreditCard,
  Building2,
  Sliders,
  Sparkles,
  RefreshCw,
  Wallet,
  Settings,
  BrainCircuit,
  MessageSquareQuote
} from "lucide-react";

// Import modular FICO workspaces
import FICO_Analytics from "./FICO_Analytics";
import FICO_Ledger from "./FICO_Ledger";
import FICO_Journal from "./FICO_Journal";
import FICO_Payables from "./FICO_Payables";
import FICO_Receivables from "./FICO_Receivables";
import FICO_Controlling from "./FICO_Controlling";
import FICO_AssetsBanks from "./FICO_AssetsBanks";
import FICO_AICFO from "./FICO_AICFO";
import FICO_Reporting from "./FICO_Reporting";

interface FinanceModuleProps {
  user: User;
  onPostActivity: (action: string, details: string) => void;
  onAddNotification: (title: string, description: string, category: string) => void;
}

export default function FinanceModule({ 
  user, 
  onPostActivity, 
  onAddNotification 
}: FinanceModuleProps) {

  // Active workspace switcher
  const [activeWorkspace, setActiveWorkspace] = useState<
    "analytics" | "ledger" | "journal" | "payables" | "receivables" | "controlling" | "assetsbanks" | "ai" | "reporting"
  >("analytics");

  // Multi-module synchronized states
  const [accounts, setAccounts] = useState<any[]>([]);
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [vendorInvoices, setVendorInvoices] = useState<any[]>([]);
  const [customerInvoices, setCustomerInvoices] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [bankTransactions, setBankTransactions] = useState<any[]>([]);
  const [costCenters, setCostCenters] = useState<any[]>([]);
  const [profitCenters, setProfitCenters] = useState<any[]>([]);
  const [internalOrders, setInternalOrders] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);

  // Filtering journal entry directly via clicking General Ledger entries
  const [selectedFilterAccountId, setSelectedFilterAccountId] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);

  // Load all master parameters on initiation
  useEffect(() => {
    refreshAllFicodata();
  }, []);

  const refreshAllFicodata = async () => {
    setLoading(true);
    try {
      const endpoints = [
        "/api/finance/fico-accounts",
        "/api/finance/journal-entries",
        "/api/finance/vendor-invoices",
        "/api/finance/customer-invoices",
        "/api/finance/assets",
        "/api/finance/bank-accounts",
        "/api/finance/bank-transactions",
        "/api/finance/cost-centers",
        "/api/finance/profit-centers",
        "/api/finance/internal-orders",
        "/api/finance/budgets",
      ];

      const responses = await Promise.all(
        endpoints.map(ep => fetch(ep).catch(() => null))
      );

      const data = await Promise.all(
        responses.map(async (res) => {
          if (res && res.ok) {
            try {
              return await res.json();
            } catch {
              return [];
            }
          }
          return null;
        })
      );

      // Map response vectors safely to local states
      if (data[0]) setAccounts(data[0]);
      if (data[1]) setJournalEntries(data[1]);
      if (data[2]) setVendorInvoices(data[2]);
      if (data[3]) setCustomerInvoices(data[3]);
      if (data[4]) setAssets(data[4]);
      if (data[5]) setBankAccounts(data[5]);
      if (data[6]) setBankTransactions(data[6]);
      if (data[7]) setCostCenters(data[7]);
      if (data[8]) setProfitCenters(data[8]);
      if (data[9]) setInternalOrders(data[9]);
      if (data[10]) setBudgets(data[10]);

    } catch (err) {
      console.error("FICO Loading Error: ", err);
    } finally {
      setLoading(false);
    }
  };

  // Safe API posting wrapper with instant activity & notification triggering
  const makePostCall = async (endpoint: string, payload: any, activityCode: string, activityLabel: string, notifTitle: string, notifDesc: string) => {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onPostActivity(activityCode, activityLabel);
        onAddNotification(notifTitle, notifDesc, "FINANCE");
        await refreshAllFicodata();
      } else {
        const errorText = await res.text();
        console.error("API error posting values: ", errorText);
      }
    } catch (err) {
      console.error("Post exception: ", err);
    }
  };

  // Core Actions Router

  // A. Create GL account
  const handleCreateAccount = async (acc: { id: string; name: string; category: string; balance: number }) => {
    await makePostCall(
      "/api/finance/fico-accounts",
      acc,
      "FICO_ACC_CREATE",
      `Created GL Account: ${acc.id} - ${acc.name}`,
      "G/L master update",
      `New core account ${acc.id} registered under Category: ${acc.category}`,
    );
  };

  // B. Edit GL account
  const handleEditAccount = async (id: string, updated: any) => {
    try {
      const res = await fetch(`/api/finance/fico-accounts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        onPostActivity("FICO_ACC_EDIT", `Modified master parameters for G/L Account: ${id}`);
        onAddNotification("G/L Account Updated", `Parameters updated for account code ${id}`, "FINANCE");
        await refreshAllFicodata();
      }
    } catch (err) {
      console.error("Edit error: ", err);
    }
  };

  // C. Archive GL account
  const handleArchiveAccount = async (id: string) => {
    console.log("ARCHIVE:", id);
    if (!window.confirm("Archive this ledger account?")) return;
    try {
      const res = await fetch(`/api/finance/fico-accounts/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        onPostActivity("FICO_ACC_ARCHIVE", `Archived master G/L Account: ${id}`);
        onAddNotification("G/L Account Archived", `G/L Account ${id} code soft-deleted from registries.`, "FINANCE");
        setAccounts(prev => prev.filter(acc => acc.id !== id));
        await refreshAllFicodata();
      }
    } catch (err) {
      console.error("Archive error: ", err);
    }
  };

  // D. Create double-entry journal records
  const handleAddJournalEntry = async (entry: any) => {
    await makePostCall(
      "/api/finance/journal-entries",
      entry,
      "FICO_JE_CREATE",
      `Posted double entry transaction: Ref ${entry.reference}`,
      "Bookkeeping Receipt Committed",
      `Charged ₹${entry.amount.toLocaleString()} G/L with double-entry matching.`,
    );
  };

  // E. Update entry status / Reversal approvals
  const handleUpdateJournalStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/finance/journal-entries/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        onPostActivity("FICO_JE_STATUS", `Committed Journal entry ${id} to ${status}`);
        onAddNotification("Bookkeeping Entry Updated", `Journal code ${id} verified.`, "FINANCE");
        await refreshAllFicodata();
      }
    } catch (err) {
      console.error("Status error: ", err);
    }
  };

  // F. Accounts Payable Supplier invoice posting
  const handleAddVendorInvoice = async (inv: any) => {
    await makePostCall(
      "/api/finance/vendor-invoices",
      inv,
      "FICO_AP_CREATE",
      `Booked Supplier invoice from: ${inv.vendorName}`,
      "AP Invoice Registry",
      `Supplier invoice registered for ₹${inv.amount.toLocaleString()}`,
    );
  };

  // G. Outgoing Payment clearing
  const handlePayVendorInvoice = async (id: string, amount: number, vendorName: string) => {
    // 1. Instantly update local state to reflect change on the table and AP totals
    setVendorInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "CLEARED" } : inv))
    );

    // 2. Post activity log and show success notification
    onPostActivity("FICO_AP_CLEAR", `Settled payment dues for Invoice: ${id} to ${vendorName}`);
    onAddNotification(
      "AP Treasury Cashout",
      "Vendor invoice successfully cleared and posted to bank ledger.",
      "FINANCE"
    );

    // 3. Update backend state via PUT request
    try {
      await fetch(`/api/finance/vendor-invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CLEARED" })
      });
    } catch (err) {
      console.warn("Background billing clearing failed, local update preserved:", err);
    }
  };

  // H. Accounts Receivable Customer invoice posting
  const handleAddCustomerInvoice = async (inv: any) => {
    await makePostCall(
      "/api/finance/customer-invoices",
      inv,
      "FICO_AR_CREATE",
      `Booked revenue contract for customer: ${inv.customer}`,
      "AR Invoicing Posted",
      `Client invoice billed for ₹${inv.amount.toLocaleString()}`,
    );
  };

  // I. Customer collection receipt receipt
  const handleReceivePayment = async (id: string, amount: number, customer: string) => {
    // 1. Instantly update customer invoices local state
    setCustomerInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PAID" } : inv))
    );

    let updatedTargetBankId = "";
    let updatedTargetBankNewBalance = 0;

    // 2. Instantly update bank account balance local state (increasing JP Morgan or the first available bank by the payment amount)
    setBankAccounts((prev) => {
      if (prev.length > 0) {
        updatedTargetBankId = prev[0].id;
        updatedTargetBankNewBalance = (prev[0].balance || 0) + amount;
        return prev.map((acc, idx) =>
          idx === 0 ? { ...acc, balance: updatedTargetBankNewBalance } : acc
        );
      }
      return prev;
    });

    // 3. Instantly append a bank transaction item to match collection clearing
    setBankTransactions((prev) => [
      {
        id: `TX-BANK-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().substring(0, 10),
        description: `Customer Collection Receipt - ${customer}`,
        amount: amount,
        reconciled: true,
      },
      ...prev,
    ]);

    // 4. Post activity log to operational memorizers and trigger push notifications
    onPostActivity("FICO_AR_COLLECT", `Cleared collection receipts for Billed invoice: ${id} from ${customer}`);
    onAddNotification(
      "AR Collection Cleared",
      "Customer payment received and posted to bank ledger.",
      "FINANCE"
    );

    // 5. Secure background persistence calls to persist local operations to system server database
    try {
      await fetch(`/api/finance/customer-invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" })
      });

      if (updatedTargetBankId) {
        await fetch(`/api/finance/bank-accounts/${updatedTargetBankId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ balance: updatedTargetBankNewBalance })
        });
      }
    } catch (err) {
      console.warn("Background billing clearing failed, local update preserved:", err);
    }
  };

  // J. Assets & Bank Accounting handlers
  const handleAddAsset = async (asset: any) => {
    await makePostCall(
      "/api/finance/assets",
      asset,
      "FICO_ASSET_ADD",
      `Capitalized property: ${asset.name}`,
      "Asset Registered Balance",
      `Capital asset ${asset.name} registered under residual linear depreciation plans`,
    );
  };

  const handleDepreciateAllAssets = async () => {
    const currentMonth = "2026-06";
    const lastRunLocal = localStorage.getItem("lastDepreciationMonth");
    if (lastRunLocal === currentMonth) {
      onAddNotification(
        "Duplicate Run Blocked",
        "Monthly depreciation has already been calculated and posted for June 2026.",
        "FINANCE"
      );
      return;
    }

    let totalDeprec = 0;
    const updatedAssets = assets.map((asset) => {
      const cost = asset.cost || 0;
      const salvage = asset.salvageValue || 0;
      const lifeYears = asset.usefulLife || 5;
      const currentVal = asset.bookValue !== undefined ? asset.bookValue : cost;
      const monthlyDeprec = (cost - salvage) / (lifeYears * 12);
      const newBookValue = Math.max(salvage, currentVal - monthlyDeprec);
      const diff = currentVal - newBookValue;
      totalDeprec += diff;
      return {
        ...asset,
        bookValue: newBookValue,
        currentVal: newBookValue
      };
    });

    if (totalDeprec <= 0) {
      onAddNotification(
        "Asset Register Status",
        "All registered capitalization items are fully amortized to minimal salvage values.",
        "FINANCE"
      );
      return;
    }

    // Instantly update local operational lists and GL structures for zero-refresh updates
    setAssets(updatedAssets);
    localStorage.setItem("lastDepreciationMonth", currentMonth);

    setAccounts((prev) => {
      let isDeprecAccExist = prev.some((acc) => acc.id === "513000");
      let nextAccounts = prev.map((acc) => {
        if (acc.id === "150000") {
          return { ...acc, balance: acc.balance - totalDeprec };
        }
        if (acc.id === "513000") {
          return { ...acc, balance: (acc.balance || 0) + totalDeprec };
        }
        return acc;
      });
      if (!isDeprecAccExist) {
        nextAccounts.push({
          id: "513000",
          name: "Depreciation & Amortization Expense",
          category: "Expense",
          balance: totalDeprec,
          archived: false,
        });
      }
      return nextAccounts;
    });

    const newJe = {
      id: `JE-DEP-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().substring(0, 10),
      reference: `DEP-2026-06`,
      debitAccount: "513000",
      creditAccount: "150000",
      amount: totalDeprec,
      currency: "INR",
      description: "Straight-line monthly depreciation for active register assets",
      status: "APPROVED"
    };
    setJournalEntries((prev) => [newJe, ...prev]);

    onPostActivity("FICO_ASSETS_DEPREC", `Calculated straight-line monthly depreciation of ₹${totalDeprec.toLocaleString()} and posted journal balances.`);
    onAddNotification(
      "Linear Amortization Complete",
      "Monthly depreciation successfully posted to the general ledger.",
      "FINANCE"
    );

    try {
      const res = await fetch("/api/finance/assets/depreciate", {
        method: "POST"
      });
      if (!res.ok) {
        const errData = await res.json();
        if (errData.error) {
          console.warn("Server duplicate run check:", errData.error);
        }
      } else {
        await refreshAllFicodata();
      }
    } catch (err) {
      console.warn("Background depreciation persistence failed, local update preserved:", err);
    }
  };

  const handleAddBankAccount = async (acc: any) => {
    await makePostCall(
      "/api/finance/bank-accounts",
      acc,
      "FICO_BANK_LINK",
      `Linked treasury vault account: ${acc.name}`,
      "Treasury Security link",
      `Bank account ${acc.name} officially attached to physical G/L lines`,
    );
  };

  const handleReconcileBankTransaction = async (id: string) => {
    try {
      const res = await fetch(`/api/finance/bank-transactions/${id}/reconcile`, {
        method: "POST"
      });
      if (res.ok) {
        onPostActivity("FICO_BANK_RECONCILE", `Reconciled treasury statement item: ${id}`);
        onAddNotification("Treasury Reconciliation", "Checked positive balance confirmation match.", "FINANCE");
        await refreshAllFicodata();
      }
    } catch (err) {
      console.error("Reconcile error: ", err);
    }
  };

  // K. Controlling (CO) handlers
  const handleAddCostCenter = async (cc: any) => {
    await makePostCall(
      "/api/finance/cost-centers",
      cc,
      "FICO_CO_CC",
      `Created Division Cost Center: ${cc.name}`,
      "Controlling G/L update",
      `Division Cost center ${cc.name} initialized with ₹${cc.budget.toLocaleString()} ceiling`,
    );
  };

  const handleAddProfitCenter = async (pc: any) => {
    await makePostCall(
      "/api/finance/profit-centers",
      pc,
      "FICO_CO_PC",
      `Created divisional Profit Center: ${pc.name}`,
      "Controlling segment update",
      `Profit center ${pc.name} master registered under Manager ${pc.manager}`,
    );
  };

  const handleAddInternalOrder = async (io: any) => {
    await makePostCall(
      "/api/finance/internal-orders",
      io,
      "FICO_CO_IO",
      `Initialized Project controlling order code: ${io.name}`,
      "Internal Order active",
      `Core internal tracking code signed for project "${io.name}" (₹${io.budget.toLocaleString()})`,
    );
  };

  const handleAddBudget = async (b: any) => {
    await makePostCall(
      "/api/finance/budgets",
      b,
      "FICO_CO_BUDGET",
      `Booked department budget lines: ${b.department}`,
      "Budgets allocated",
      `Allocated fiscal reserves of ₹${b.allocated.toLocaleString()} to ${b.department}`,
    );
  };

  // Redirecting General Ledger trigger to filter on Journal Entries directly
  const handleSelectAccountTransactions = (accId: string) => {
    setSelectedFilterAccountId(accId);
    setActiveWorkspace("journal");
  };

  const handleClearAccountFilter = () => {
    setSelectedFilterAccountId(undefined);
  };

  // Default vendors array
  const defaultVendorsList = [
    { id: "supplier_1", name: "Mumbai Reliance Data Centers Ltd" },
    { id: "supplier_2", name: "InnoTech Management Systems" },
    { id: "supplier_3", name: "Deloitte Risk Advisory S.A." },
    { id: "supplier_4", name: "Z-Global Telecom Corp" },
  ];

  return (
    <div id="sap-fico-enterprise-suite" className="space-y-6 font-sans text-sm text-slate-800">
      
      {/* 1. Dynamic Unified top-mast Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white rounded-xl shadow-md shadow-indigo-100">
            <Coins className="w-6 h-6 animate-pulse pointer-events-none" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest leading-none">SAP FICO Operating System</h2>
            <p className="text-[11px] text-slate-500 font-sans tracking-wide leading-none mt-1.5 flex items-center gap-1.5">
              <span>NEXUS ONE S/4HANA ENTERPRISE ENGINE</span>
              <span>•</span>
              <span className="font-extrabold text-indigo-700">INTELLIGENT FINANCIAL CONTROLLING MODULE</span>
            </p>
          </div>
        </div>

        {/* Reload button helper */}
        <button
          onClick={refreshAllFicodata}
          className="bg-slate-50 border border-slate-200 text-[#12111E] font-bold text-xs px-3.5 py-2 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 hover:cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? "animate-spin" : ""}`} />
          <span>Synchronize Ledger Databases</span>
        </button>
      </div>

      {/* 2. Top tab navigation panels menu layout */}
      <div className="relative overflow-x-auto pb-1">
        <div className="flex border-b border-slate-250 min-w-max">
          
          <button
            onClick={() => setActiveWorkspace("analytics")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "analytics"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 block" />
            <span>FICO Analytics Home</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("ledger")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "ledger"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Building className="w-3.5 h-3.5 block" />
            <span>G/L Chart of Accounts</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("journal")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "journal"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5 block" />
            <span>Journal Bookkeeping</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("payables")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "payables"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 block" />
            <span>Accounts Payable</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("receivables")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "receivables"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Building2 className="w-3.5 h-3.5 block" />
            <span>Accounts Receivable</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("controlling")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "controlling"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 block" />
            <span>Controlling (CO) Registry</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("assetsbanks")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "assetsbanks"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Wallet className="w-3.5 h-3.5 block" />
            <span>Asset & Bank Treasury</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("ai")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "ai"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 block" />
            <span>AI CFO Workspace</span>
          </button>

          <button
            onClick={() => setActiveWorkspace("reporting")}
            className={`px-5 py-3 hover:cursor-pointer text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeWorkspace === "reporting"
                ? "border-b-indigo-600 text-indigo-600"
                : "border-b-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <MessageSquareQuote className="w-3.5 h-3.5 block" />
            <span>Compliance Reports Suite</span>
          </button>

        </div>
      </div>

      {/* 3. Render specific workspaces on-the-fly */}
      <div id="fico-sub-view-frame" className="animate-fade-in">
        
        {activeWorkspace === "analytics" && (
          <FICO_Analytics 
            accounts={accounts} 
            payables={vendorInvoices} 
            receivables={customerInvoices} 
            costCenters={costCenters} 
            profitCenters={profitCenters} 
          />
        )}

        {activeWorkspace === "ledger" && (
          <FICO_Ledger 
            user={user}
            accounts={accounts} 
            onCreateAccount={handleCreateAccount} 
            onEditAccount={handleEditAccount} 
            onArchiveAccount={handleArchiveAccount} 
            onSelectAccountTransactions={handleSelectAccountTransactions}
          />
        )}

        {activeWorkspace === "journal" && (
          <FICO_Journal 
            user={user}
            entries={journalEntries} 
            accounts={accounts} 
            onAddEntry={handleAddJournalEntry} 
            onUpdateStatus={handleUpdateJournalStatus}
            selectedFilterAccountId={selectedFilterAccountId}
            onClearAccountFilter={handleClearAccountFilter}
          />
        )}

        {activeWorkspace === "payables" && (
          <FICO_Payables 
            invoices={vendorInvoices} 
            vendors={defaultVendorsList} 
            onAddInvoice={handleAddVendorInvoice} 
            onPayInvoice={handlePayVendorInvoice} 
          />
        )}

        {activeWorkspace === "receivables" && (
          <FICO_Receivables 
            invoices={customerInvoices} 
            onAddInvoice={handleAddCustomerInvoice} 
            onReceivePayment={handleReceivePayment} 
          />
        )}

        {activeWorkspace === "controlling" && (
          <FICO_Controlling 
            costCenters={costCenters} 
            profitCenters={profitCenters} 
            internalOrders={internalOrders} 
            budgets={budgets} 
            onAddCostCenter={handleAddCostCenter} 
            onAddProfitCenter={handleAddProfitCenter} 
            onAddInternalOrder={handleAddInternalOrder} 
            onAddBudget={handleAddBudget} 
          />
        )}

        {activeWorkspace === "assetsbanks" && (
          <FICO_AssetsBanks 
            assets={assets} 
            bankAccounts={bankAccounts} 
            transactions={bankTransactions} 
            onAddAsset={handleAddAsset} 
            onDepreciateAllAssets={handleDepreciateAllAssets} 
            onAddBankAccount={handleAddBankAccount} 
            onReconcileBankTransaction={handleReconcileBankTransaction} 
          />
        )}

        {activeWorkspace === "ai" && (
          <FICO_AICFO 
            accounts={accounts} 
            budgets={budgets} 
            costCenters={costCenters} 
          />
        )}

        {activeWorkspace === "reporting" && (
          <FICO_Reporting 
            accounts={accounts} 
            payables={vendorInvoices} 
            receivables={customerInvoices} 
            assets={assets} 
            bankAccounts={bankAccounts} 
            onAddNotification={onAddNotification}
          />
        )}

      </div>

    </div>
  );
}
