/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User } from "../types";
import { canPerformAction } from "../accessControl";
import { ERPPermission } from "../permissions";
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  Check, 
  RefreshCw, 
  FileCheck,
  X,
  Sparkles,
  ArrowUpRight,
  TrendingDown
} from "lucide-react";

interface FicoAccount {
  id: string;
  name: string;
  category: string;
}

interface FicoJournalEntry {
  id: string;
  date: string;
  reference: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  currency: string;
  description: string;
  status: "APPROVED" | "PENDING_APPROVAL" | "DRAFT" | "REVERSED" | string;
}

interface FICO_JournalProps {
  user: User;
  entries: FicoJournalEntry[];
  accounts: FicoAccount[];
  onAddEntry: (entry: Omit<FicoJournalEntry, "id">) => Promise<void>;
  onUpdateStatus: (id: string, status: string) => Promise<void>;
  selectedFilterAccountId?: string;
  onClearAccountFilter?: () => void;
}

export default function FICO_Journal({
  user,
  entries,
  accounts,
  onAddEntry,
  onUpdateStatus,
  selectedFilterAccountId,
  onClearAccountFilter
}: FICO_JournalProps) {

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form Fields
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [reference, setReference] = useState("");
  const [debitAccount, setDebitAccount] = useState("");
  const [creditAccount, setCreditAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [description, setDescription] = useState("");
  const [isDraft, setIsDraft] = useState(false);

  // Initialize dropdown defaults
  React.useEffect(() => {
    if (accounts.length > 0) {
      if (!debitAccount) setDebitAccount(accounts[0].id);
      if (!creditAccount) setCreditAccount(accounts[Math.min(1, accounts.length - 1)].id);
    }
  }, [accounts]);

  const filteredEntries = entries.filter(je => {
    // Search match
    const matchesSearch = 
      je.id.toLowerCase().includes(search.toLowerCase()) || 
      je.reference.toLowerCase().includes(search.toLowerCase()) ||
      je.description.toLowerCase().includes(search.toLowerCase());
    
    // Status match
    const matchesStatus = statusFilter === "All" || je.status === statusFilter;

    // Direct account select trigger from GL module
    const matchesAccountFilter = 
      !selectedFilterAccountId || 
      je.debitAccount === selectedFilterAccountId || 
      je.creditAccount === selectedFilterAccountId;

    return matchesSearch && matchesStatus && matchesAccountFilter;
  });

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return alert("Amount must be positive");
    if (debitAccount === creditAccount) return alert("Error: Double Entry Violation. Debit and Credit accounts must be distinct!");

    const payload = {
      date,
      reference: reference || `REF-${Date.now().toString().slice(-4)}`,
      debitAccount,
      creditAccount,
      amount: parseFloat(amount),
      currency,
      description,
      status: isDraft ? "DRAFT" : "APPROVED"
    };

    await onAddEntry(payload);
    
    // Reset fields
    setReference("");
    setAmount("");
    setDescription("");
    setShowAddForm(false);
  };

  const handleReverse = async (entry: FicoJournalEntry) => {
    if (!window.confirm(`Are you sure you want to reversely match Journal entry: ${entry.id}? This will generate an offsetting counter-entry.`)) return;
    
    // 1. Mark current entry as REVERSED
    await onUpdateStatus(entry.id, "REVERSED");

    // 2. Post off-setting entry
    const oppositePayload = {
      date: new Date().toISOString().substring(0, 10),
      reference: `REV-${entry.id}`,
      debitAccount: entry.creditAccount, // invert accounts for proper physical zero-out
      creditAccount: entry.debitAccount,
      amount: entry.amount,
      currency: entry.currency,
      description: `Off-setting reversal counter entry for ${entry.id} - ${entry.description}`,
      status: "APPROVED"
    };

    await onAddEntry(oppositePayload);
  };

  const getAccountName = (id: string) => {
    const acc = accounts.find(a => a.id === id);
    return acc ? `${id} - ${acc.name}` : id;
  };

  return (
    <div className="space-y-6">

      {/* active filter indicator from external triggers */}
      {selectedFilterAccountId && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex items-center justify-between text-xs text-indigo-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse pointer-events-none" />
            <span>Currently filtering journal ledger for active account: <strong>{getAccountName(selectedFilterAccountId)}</strong></span>
          </div>
          <button 
            onClick={onClearAccountFilter} 
            className="text-indigo-600 hover:text-indigo-950 font-bold hover:underline"
          >
            Clear Filter
          </button>
        </div>
      )}

      {/* Query Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Journal Code, Reference or Description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs px-9 py-2.5 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs px-2.5 py-2.5 rounded-lg text-slate-600 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 hover:cursor-pointer"
            >
              <option value="All">All statuses</option>
              <option value="APPROVED">Approved / Committed</option>
              <option value="PENDING_APPROVAL">Pending Approval</option>
              <option value="DRAFT">Draft</option>
              <option value="REVERSED">Reversals Only</option>
            </select>
          </div>
        </div>

        {canPerformAction(user.role, ERPPermission.CREATE_JOURNAL) && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-bold shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post G/L Journal Entry</span>
          </button>
        )}
      </div>

      {/* Creation form */}
      {showAddForm && (
        <form onSubmit={handlePost} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4 font-sans text-slate-800 shadow-inner">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wide flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-600" /> Book SAP Compliant Double Entry Receipt
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Entry Value Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Reference Number</label>
              <input
                type="text"
                required
                placeholder="e.g. JE-INV-39201"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Currency Code</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 hover:cursor-pointer"
              >
                <option value="INR">INR ($) - US Dollars</option>
                <option value="EUR">EUR (€) - Euros</option>
                <option value="JPY">JPY (¥) - Japanese Yen</option>
              </select>
            </div>

            {/* Debit Account selector */}
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1 flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" /> DEBIT ACCOUNT (DR)
              </label>
              <select
                value={debitAccount}
                onChange={(e) => setDebitAccount(e.target.value)}
                className="w-full bg-white border border-slate-250 rounded-lg px-2 py-2 text-xs text-slate-800 hover:cursor-pointer"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.id} - {acc.name}</option>
                ))}
              </select>
            </div>

            {/* Credit Account selector */}
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1 flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5 text-rose-650" /> CREDIT ACCOUNT (CR)
              </label>
              <select
                value={creditAccount}
                onChange={(e) => setCreditAccount(e.target.value)}
                className="w-full bg-white border border-slate-250 rounded-lg px-2 py-2 text-xs text-slate-800 hover:cursor-pointer"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.id} - {acc.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Transactional Value Amount</label>
              <input
                type="number"
                required
                placeholder="e.g. 15000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Description / Booking Memo</label>
              <input
                type="text"
                required
                placeholder="Brief justification summary..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDraftBox"
                checked={isDraft}
                onChange={(e) => setIsDraft(e.target.checked)}
                className="rounded border-slate-300 hover:cursor-pointer"
              />
              <label htmlFor="isDraftBox" className="text-xs text-slate-500 hover:cursor-pointer font-medium">Save as DRAFT Entry (does not affect account balances yet)</label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-white hover:bg-slate-100 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
              >
                Discard
              </button>
              <button
                type="submit"
                className="bg-[#12111E] hover:bg-[#1C1A30] text-white px-4 py-2 text-xs rounded-lg font-bold"
              >
                {isDraft ? "Store Draft Entry" : "Commit Post Entry"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* entries Table */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden mt-6">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-indigo-600" /> Historical Audit Trail (Double-Entry Logs)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">Journal Code</th>
                <th className="p-3">Posting Date</th>
                <th className="p-3">Debit Side (DR)</th>
                <th className="p-3">Credit Side (CR)</th>
                <th className="p-3 text-right">Value Amount</th>
                <th className="p-3">Reference / Explanations</th>
                <th className="p-3">Ledger Status</th>
                <th className="p-3 text-center">Executive Commands</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 font-semibold">No journal entries found matching filters</td>
                </tr>
              ) : (
                filteredEntries.map((je) => (
                  <tr key={je.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-indigo-700">{je.id}</td>
                    <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{je.date}</td>
                    <td className="p-3 font-medium text-slate-800">{getAccountName(je.debitAccount)}</td>
                    <td className="p-3 font-medium text-slate-800">{getAccountName(je.creditAccount)}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">
                      ₹{je.amount.toLocaleString()} ({je.currency})
                    </td>
                    <td className="p-3 text-slate-500 max-w-xs truncate" title={je.description}>
                      <span className="block font-bold text-slate-700 text-[10px] leading-tight mb-0.5">{je.reference}</span>
                      <span className="block font-medium text-[10.5px] leading-tight">{je.description}</span>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 font-sans text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                        je.status === "APPROVED"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : je.status === "REVERSED"
                          ? "bg-rose-50 border-rose-250 text-rose-700"
                          : je.status === "DRAFT"
                          ? "bg-slate-100 border-slate-200 text-slate-500"
                          : "bg-amber-50 border-amber-200 text-amber-700"
                      }`}>
                        {je.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1.5">
                        {je.status === "DRAFT" && canPerformAction(user.role, ERPPermission.APPROVE_JOURNAL) && (
                          <button
                            onClick={() => onUpdateStatus(je.id, "APPROVED")}
                            className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-extrabold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {je.status === "APPROVED" && canPerformAction(user.role, ERPPermission.EDIT_JOURNAL) && (
                          <button
                            onClick={() => handleReverse(je)}
                            className="bg-rose-50 hover:bg-rose-150 border border-rose-220 text-rose-700 font-extrabold text-[10px] px-2 px-1 rounded flex items-center gap-1 cursor-pointer"
                            title="Reverse this transaction completely with a balancing counterpart"
                          >
                            <RefreshCw className="w-2.5 h-2.5" />
                            <span>Reverse</span>
                          </button>
                        )}
                        {je.status === "REVERSED" && (
                          <span className="text-[10px] text-slate-400 font-bold uppercase select-none">Offset Linked</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
