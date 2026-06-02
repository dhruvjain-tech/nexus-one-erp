/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Inbox, 
  Plus, 
  Search, 
  Calendar, 
  CreditCard, 
  CheckCircle,
  Clock,
  X,
  TrendingDown
} from "lucide-react";

interface VendorInvoice {
  id: string;
  vendorId: string;
  vendorName: string;
  item: string;
  amount: number;
  dueDate: string;
  date: string;
  status: "PENDING" | "PAID" | string;
}

interface Vendor {
  id: string;
  name: string;
}

interface FICO_PayablesProps {
  invoices: VendorInvoice[];
  vendors: Vendor[];
  onAddInvoice: (inv: Omit<VendorInvoice, "id">) => Promise<void>;
  onPayInvoice: (id: string, amount: number, vendorName: string) => Promise<void>;
}

export default function FICO_Payables({
  invoices,
  vendors,
  onAddInvoice,
  onPayInvoice
}: FICO_PayablesProps) {

  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form Fields
  const [vendorId, setVendorId] = useState("");
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().substring(0, 10));
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));

  React.useEffect(() => {
    if (vendors.length > 0 && !vendorId) {
      setVendorId(vendors[0].id);
    }
  }, [vendors]);

  // Calculations for Widgets
  const outstandingPayables = invoices
    .filter(i => i.status === "PENDING")
    .reduce((sum, i) => sum + i.amount, 0);

  // Due this week (assuming date calculation)
  const isDueThisWeek = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(now.getDate() + 7);
    return d >= now && d <= oneWeekFromNow;
  };

  const dueThisWeek = invoices
    .filter(i => i.status === "PENDING" && isDueThisWeek(i.dueDate))
    .reduce((sum, i) => sum + i.amount, 0);

  // Mock Vendor Aging calculation
  const getAgingBreakdown = () => {
    let zeroToThirty = 0;
    let thirtyToSixty = 0;
    let sixtyPlus = 0;

    invoices.filter(i => i.status === "PENDING").forEach(i => {
      const diffTime = Math.abs(new Date().getTime() - new Date(i.date).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 30) zeroToThirty += i.amount;
      else if (diffDays <= 60) thirtyToSixty += i.amount;
      else sixtyPlus += i.amount;
    });

    return { zeroToThirty, thirtyToSixty, sixtyPlus };
  };

  const aging = getAgingBreakdown();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0 || !item.trim()) return;
    
    const selectedVendor = vendors.find(v => v.id === vendorId);
    
    await onAddInvoice({
      vendorId,
      vendorName: selectedVendor ? selectedVendor.name : "Service Supplier",
      item,
      amount: parseFloat(amount),
      dueDate,
      date,
      status: "PENDING"
    });

    setItem("");
    setAmount("");
    setShowAddForm(false);
  };

  const filteredInvoices = invoices.filter(i => 
    i.vendorName.toLowerCase().includes(search.toLowerCase()) ||
    i.item.toLowerCase().includes(search.toLowerCase()) ||
    i.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* Mini Widget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Outstanding Payables */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Accounts Payable Credit</span>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">₹{outstandingPayables.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block font-medium">Accumulated supplier claims</span>
          </div>
          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
            <Clock className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Due This Week */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Due This Week</span>
            <span className="text-xl font-extrabold text-amber-600 tracking-tight">₹{dueThisWeek.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block font-medium">Critical settlement dates</span>
          </div>
          <div className="p-2.5 bg-amber-50 border border-amber-150 text-amber-600 rounded-xl">
            <Calendar className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* AP Aging analysis graph */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block mb-1">Aging Analysis (Outstanding)</span>
          
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>0-30 Days</span>
              <span>₹{aging.zeroToThirty.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingPayables > 0 ? (aging.zeroToThirty / outstandingPayables) * 100 : 0}%` }} className="h-full rounded-full bg-emerald-500"></div>
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>30-60 Days</span>
              <span>₹{aging.thirtyToSixty.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingPayables > 0 ? (aging.thirtyToSixty / outstandingPayables) * 100 : 0}%` }} className="h-full rounded-full bg-amber-400"></div>
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>60+ Days</span>
              <span>₹{aging.sixtyPlus.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingPayables > 0 ? (aging.sixtyPlus / outstandingPayables) * 100 : 0}%` }} className="h-full rounded-full bg-rose-500"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Query Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search vendor invoices by vendor name or items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-xs px-9 py-2.5 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-bold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Post Vendor Invoice</span>
        </button>
      </div>

      {/* Post Invoice Form */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4 text-slate-800">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wide flex items-center gap-1.5">
              <Inbox className="w-4 h-4 text-indigo-600" /> Book Purchase Vendor Invoice
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Select Core Vendor</label>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none hover:cursor-pointer"
              >
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Service description / Invoice item</label>
              <input
                type="text"
                required
                placeholder="Cloud reserve node monthly rent, advisory SLA block, etc."
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Billed Amount ($)</label>
              <input
                type="number"
                required
                placeholder="e.g. 85000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Billing Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Settlement Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-white hover:bg-slate-100 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
            >
              Discard
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-rose-600 to-red-600 text-white px-4 py-2 text-xs rounded-lg font-bold"
            >
              Post Invoice Ledger Account
            </button>
          </div>
        </form>
      )}

      {/* Table listing */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
            <Inbox className="w-4 h-4 text-rose-500" /> Incoming Vendor Invoices Ledger records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">Invoice Number</th>
                <th className="p-3">Supplier Name</th>
                <th className="p-3">Billed Item Description</th>
                <th className="p-3 text-right">Invoice Balance</th>
                <th className="p-3">Posting Date</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Clearing Status</th>
                <th className="p-3 text-center font-bold">Accounting Commands</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 font-semibold">No vendor bills recorded in registry yet</td>
                </tr>
              ) : (
                filteredInvoices.map(i => (
                  <tr key={i.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-700">{i.id}</td>
                    <td className="p-3 font-semibold text-slate-800">{i.vendorName}</td>
                    <td className="p-3 text-slate-500">{i.item}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">₹{i.amount.toLocaleString()}</td>
                    <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{i.date}</td>
                    <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{i.dueDate}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                        i.status === "PAID" || i.status === "CLEARED"
                          ? "bg-emerald-50 border-emerald-250 text-emerald-700"
                          : "bg-amber-50 border-amber-250 text-amber-700"
                      }`}>
                        {i.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center items-center relative z-10" style={{ pointerEvents: "auto" }}>
                        {i.status === "PENDING" ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onPayInvoice(i.id, i.amount, i.vendorName);
                            }}
                            className="bg-slate-900 text-white font-extrabold text-[10px] px-3 py-1.5 rounded hover:bg-slate-800 flex items-center gap-1 hover:cursor-pointer relative z-20"
                            style={{ cursor: "pointer", pointerEvents: "auto" }}
                          >
                            <CreditCard className="w-2.5 h-2.5 pointer-events-none" /> Book Bank Clearing Cashout
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-bold uppercase flex items-center gap-0.5 whitespace-nowrap">
                            <CheckCircle className="w-3.5 h-3.5" /> Complete Paid Clearing
                          </span>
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
