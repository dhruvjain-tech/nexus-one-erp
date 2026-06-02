/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Building2, 
  Plus, 
  Search, 
  Calendar, 
  Coins, 
  CheckCircle,
  Clock,
  X,
  ArrowUpRight
} from "lucide-react";

interface CustomerInvoice {
  id: string;
  customer: string;
  item: string;
  amount: number;
  dueDate: string;
  date: string;
  status: "PENDING" | "PAID" | string;
}

interface FICO_ReceivablesProps {
  invoices: CustomerInvoice[];
  onAddInvoice: (inv: Omit<CustomerInvoice, "id">) => Promise<void>;
  onReceivePayment: (id: string, amount: number, customer: string) => Promise<void>;
}

export default function FICO_Receivables({
  invoices,
  onAddInvoice,
  onReceivePayment
}: FICO_ReceivablesProps) {

  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form Fields
  const [customer, setCustomer] = useState("");
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().substring(0, 10));
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));

  // Outstanding widgets calculations
  const outstandingReceivables = invoices
    .filter(i => i.status === "PENDING")
    .reduce((sum, i) => sum + i.amount, 0);

  // Overdue calculation
  const isOverdue = (invoice: CustomerInvoice) => {
    return invoice.status === "PENDING" && new Date(invoice.dueDate) < new Date();
  };

  const overdueInvoicesVal = invoices
    .filter(isOverdue)
    .reduce((sum, i) => sum + i.amount, 0);

  // Aging analysis
  const getCustomerAging = () => {
    let current = 0; // due inside next 30 days
    let overdue1to30 = 0; // overdue by 1-30 days
    let overdue30plus = 0; // overdue > 30 days

    invoices.filter(i => i.status === "PENDING").forEach(i => {
      const dueDateVal = new Date(i.dueDate);
      const nowVal = new Date();
      
      if (dueDateVal >= nowVal) {
        current += i.amount;
      } else {
        const diffTime = Math.abs(nowVal.getTime() - dueDateVal.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 30) overdue1to30 += i.amount;
        else overdue30plus += i.amount;
      }
    });

    return { current, overdue1to30, overdue30plus };
  };

  const aging = getCustomerAging();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0 || !customer.trim() || !item.trim()) return;

    await onAddInvoice({
      customer,
      item,
      amount: parseFloat(amount),
      dueDate,
      date,
      status: "PENDING"
    });

    setCustomer("");
    setItem("");
    setAmount("");
    setShowAddForm(false);
  };

  const filteredInvoices = invoices.filter(i => 
    i.customer.toLowerCase().includes(search.toLowerCase()) ||
    i.item.toLowerCase().includes(search.toLowerCase()) ||
    i.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* KPI Balances Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Outstanding Receivables */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Accounts Receivable Debit</span>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">₹{outstandingReceivables.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block font-medium">Billed outstanding Customer invoices</span>
          </div>
          <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl">
            <Coins className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Overdue Invoices */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block font-sans">Overdue Customer Dues</span>
            <span className="text-xl font-extrabold text-rose-600 tracking-tight">₹{overdueInvoicesVal.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block font-medium">Overdue client collection warning threshold</span>
          </div>
          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
            <Clock className="w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* Customer Aging Widgets */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block mb-1">AR Collections Aging</span>
          
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>Standard Current Due</span>
              <span>₹{aging.current.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingReceivables > 0 ? (aging.current / outstandingReceivables) * 100 : 0}%` }} className="h-full rounded-full bg-emerald-500"></div>
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>Overdue 0-30 Days</span>
              <span>₹{aging.overdue1to30.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingReceivables > 0 ? (aging.overdue1to30 / outstandingReceivables) * 100 : 0}%` }} className="h-full rounded-full bg-amber-400"></div>
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>Overdue 30+ Days</span>
              <span>₹{aging.overdue30plus.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div style={{ width: `${outstandingReceivables > 0 ? (aging.overdue30plus / outstandingReceivables) * 100 : 0}%` }} className="h-full rounded-full bg-rose-500"></div>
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
            placeholder="Search receivables ledger by customer profile or item descriptions..."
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
          <span>Post Customer Billing</span>
        </button>
      </div>

      {/* Post customer invoices Form */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4 text-slate-800 shadow-inner">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wide flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-600" /> Book Outgoing Revenue Customer Billing
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Customer Client Profile</label>
              <input
                type="text"
                required
                placeholder="e.g. BMW North America Inc"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Billing Item Description</label>
              <input
                type="text"
                required
                placeholder="SaaS Enterprise license period renewal, professional cloud migration fees"
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Authorized Amount ($)</label>
              <input
                type="number"
                required
                placeholder="e.g. 245000"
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
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Collating Due Date</label>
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
              className="bg-gradient-to-r from-emerald-600 to-green-650 text-white px-4 py-2 text-xs rounded-lg font-bold"
            >
              Post Billing Receivable
            </button>
          </div>
        </form>
      )}

      {/* Outgoing billing invoices table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-500 block" /> Sales Revenue Invoices Billed Ledger
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">Billing Number</th>
                <th className="p-3">Customer Client Name</th>
                <th className="p-3">Contracted Item Summary</th>
                <th className="p-3 text-right">Invoice Balance</th>
                <th className="p-3">Billing Date</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Settlement Clearing</th>
                <th className="p-3 text-center">Accounting Commands</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 font-semibold">No active billing accounts registered yet</td>
                </tr>
              ) : (
                filteredInvoices.map(i => {
                  const overdue = isOverdue(i);
                  return (
                    <tr key={i.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-slate-700">{i.id}</td>
                      <td className="p-3 font-semibold text-slate-800">{i.customer}</td>
                      <td className="p-3 text-slate-500">{i.item}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">₹{i.amount.toLocaleString()}</td>
                      <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{i.date}</td>
                      <td className="p-3 font-mono text-slate-500 whitespace-nowrap">
                        <span className={overdue ? "text-rose-600 font-bold" : ""}>{i.dueDate}</span>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                          i.status === "PAID"
                            ? "bg-emerald-50 border-emerald-250 text-emerald-700"
                            : overdue
                            ? "bg-rose-50 border-rose-250 text-rose-700 animate-pulse"
                            : "bg-amber-50 border-amber-255 text-amber-700"
                        }`}>
                          {i.status === "PENDING" && overdue ? "Overdue" : i.status}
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
                                onReceivePayment(i.id, i.amount, i.customer);
                              }}
                              className="bg-indigo-600 text-white font-extrabold text-[10px] px-3 py-1.5 rounded hover:bg-indigo-700 flex items-center gap-1 hover:cursor-pointer relative z-20 shadow-sm"
                              style={{ cursor: "pointer", pointerEvents: "auto" }}
                            >
                              <Coins className="w-2.5 h-2.5 pointer-events-none" /> Book Collection Receipt
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-600 font-bold uppercase flex items-center gap-0.5 whitespace-nowrap">
                              <CheckCircle className="w-3.5 h-3.5" /> COMPLETE PAID CLEARING
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
