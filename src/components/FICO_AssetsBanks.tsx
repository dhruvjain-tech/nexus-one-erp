/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Building2, 
  Plus, 
  RefreshCw, 
  Layers, 
  TrendingDown, 
  Award, 
  Wallet, 
  CheckCircle,
  Clock,
  Zap,
  X
} from "lucide-react";

interface Asset {
  id: string;
  name: string;
  category: string;
  cost: number;
  salvageValue: number;
  usefulLife: number; // in years
  bookValue: number; // calculated straight-line depreciation value
}

interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  currency: string;
}

interface BankTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  reconciled: boolean;
}

interface FICO_AssetsBanksProps {
  assets: Asset[];
  bankAccounts: BankAccount[];
  transactions: BankTransaction[];
  onAddAsset: (asset: Omit<Asset, "id">) => Promise<void>;
  onDepreciateAllAssets: () => Promise<void>;
  onAddBankAccount: (acc: Omit<BankAccount, "id">) => Promise<void>;
  onReconcileBankTransaction: (id: string) => Promise<void>;
}

export default function FICO_AssetsBanks({
  assets = [],
  bankAccounts = [],
  transactions = [],
  onAddAsset,
  onDepreciateAllAssets,
  onAddBankAccount,
  onReconcileBankTransaction
}: FICO_AssetsBanksProps) {

  const [activeSegment, setActiveSegment] = useState<"assets" | "banks">("assets");
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [showBankForm, setShowBankForm] = useState(false);

  // Asset Form
  const [aName, setAName] = useState("");
  const [aCat, setACat] = useState("Infrastructure & Servers");
  const [aCost, setACost] = useState("");
  const [aSalvage, setASalvage] = useState("");
  const [aLife, setALife] = useState("5");

  // Bank Form
  const [bName, setBName] = useState("");
  const [bNo, setBNo] = useState("");
  const [bBal, setBBal] = useState("");
  const [bCur, setBCur] = useState("INR");

  const [depreciatingLoading, setDepreciatingLoading] = useState(false);
  const [showConfirmDeprec, setShowConfirmDeprec] = useState(false);

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aName.trim() || !aCost || !aLife) return;
    await onAddAsset({
      name: aName,
      category: aCat,
      cost: parseFloat(aCost),
      salvageValue: parseFloat(aSalvage) || 0,
      usefulLife: parseInt(aLife),
      bookValue: parseFloat(aCost)
    });
    setAName("");
    setACost("");
    setASalvage("");
    setShowAssetForm(false);
  };

  const handleCreateBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || !bNo.trim() || !bBal) return;
    await onAddBankAccount({
      name: bName,
      accountNumber: bNo,
      balance: parseFloat(bBal),
      currency: bCur
    });
    setBName("");
    setBNo("");
    setBBal("");
    setShowBankForm(false);
  };

  const handleRunDepreciation = async () => {
    // Open high fidelity in-UI modal bypass for iframe window.confirm blocks
    setShowConfirmDeprec(true);
  };

  // Cash positions aggregation
  const totalCashPositions = bankAccounts.reduce((sum, b) => sum + b.balance, 0);

  return (
    <div className="space-y-6">

      {showConfirmDeprec && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wide mb-3 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-indigo-600 animate-spin animate-duration-1000" /> Confirm Asset Depreciation Run
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-5">
              Are you sure you want to run the straight-line monthly depreciation cycle? This will calculate accurate depreciation fractions for all active items, reduce ledger valuation, and post balancing entries to the general ledger.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmDeprec(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-lg"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowConfirmDeprec(false);
                  setDepreciatingLoading(true);
                  await onDepreciateAllAssets();
                  setDepreciatingLoading(false);
                }}
                className="bg-[#12111E] hover:bg-[#1C1A30] text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm"
              >
                Yes, Post Depreciation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub menu selectors */}
      <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200">
        <button
          onClick={() => setActiveSegment("assets")}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeSegment === "assets" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Asset Management</span>
        </button>
        <button
          onClick={() => setActiveSegment("banks")}
          className={`flex items-center gap-1.5 px-4 py-2 hover:cursor-pointer text-xs font-bold rounded-lg transition-all ${
            activeSegment === "banks" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Bank Accounting & Cash position</span>
        </button>
      </div>

      {activeSegment === "assets" ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Fixed Capital Asset Registers</h4>
              <p className="text-[11px] text-slate-500 block leading-tight mt-1">
                Monitors corporate infrastructure depreciation cycles using straightening ledger ratios.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRunDepreciation}
                disabled={depreciatingLoading}
                className="bg-[#12111E] text-white hover:bg-[#1C1A30] text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-bold hover:cursor-pointer shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${depreciatingLoading ? "animate-spin" : ""}`} />
                <span>Run Monthly Depreciation</span>
              </button>

              <button
                onClick={() => setShowAssetForm(!showAssetForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 py-2.5 rounded-lg flex items-center gap-1 font-bold hover:cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Fixed Asset</span>
              </button>
            </div>
          </div>

          {showAssetForm && (
            <form onSubmit={handleCreateAsset} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-slate-800 font-sans shadow-inner">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase text-slate-800 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-indigo-600" /> Book New Capitalized Property/Asset
                </span>
                <button type="button" onClick={() => setShowAssetForm(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Asset Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune HPC GPU Clusters Block-E"
                    value={aName}
                    onChange={(e) => setAName(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Asset Category</label>
                  <select
                    value={aCat}
                    onChange={(e) => setACat(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-2 py-1.5 text-xs text-slate-800 hover:cursor-point"
                  >
                    <option value="Infrastructure & Servers">Infrastructure & Servers</option>
                    <option value="Real Estate & Facilities">Real Estate & Facilities</option>
                    <option value="Vehicles & Transport">Vehicles & Transport</option>
                    <option value="Intangible IP Patents">Intangible IP Patents</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Initial Purchase Cost ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 550000"
                    value={aCost}
                    onChange={(e) => setACost(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Guaranteed Salvage Value ($)</label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={aSalvage}
                    onChange={(e) => setASalvage(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Useful Lifespan (Years)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5"
                    value={aLife}
                    onChange={(e) => setALife(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowAssetForm(false)}
                  className="bg-white hover:bg-slate-100 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs rounded-lg font-bold"
                >
                  Commit Capitalize Asset
                </button>
              </div>
            </form>
          )}

          {/* Registry Listing table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" /> Operational Fixed Assets Registry Ledger
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-3">Asset Code</th>
                    <th className="p-3">Description Name</th>
                    <th className="p-3">Category Class</th>
                    <th className="p-3 text-right">Initial Purchase Cost</th>
                    <th className="p-3 text-right">Guaranteed Salvage</th>
                    <th className="p-3 text-center">Lifespan Useful Duration</th>
                    <th className="p-3 text-right font-extrabold text-indigo-900">Current Residual Book Value</th>
                    <th className="p-3 text-right text-rose-600">Amortization Offset Year Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
                  {(assets || []).map(a => {
                    const cost = a.cost ?? 0;
                    const salvageValue = a.salvageValue ?? 0;
                    const usefulLife = a.usefulLife || 1;
                    const bookValue = a.bookValue !== undefined ? a.bookValue : ((a as any).currentVal !== undefined ? (a as any).currentVal : cost);
                    const straightLineYearlyDeprec = (cost - salvageValue) / usefulLife;
                    return (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-700">{a.id}</td>
                        <td className="p-3 font-semibold text-slate-800">{a.name}</td>
                        <td className="p-3 text-slate-500">{a.category}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">₹{cost.toLocaleString()}</td>
                        <td className="p-3 text-right font-mono text-slate-500">₹{salvageValue.toLocaleString()}</td>
                        <td className="p-3 text-center font-bold text-slate-700 font-mono">{usefulLife} Years</td>
                        <td className="p-3 text-right font-mono font-extrabold text-[#1A182F]">₹{bookValue.toLocaleString()}</td>
                        <td className="p-3 text-right font-mono font-bold text-rose-600">-${straightLineYearlyDeprec.toLocaleString()}/yr</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Liquidity summary */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm border-l-4 border-l-indigo-600">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Aggregated Cash Liquidity</span>
                <span className="text-xl font-extrabold text-slate-900 tracking-tight">₹{totalCashPositions.toLocaleString()}</span>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                  <Zap className="w-3 h-3 animate-pulse pointer-events-none" /> Live Bank Balances
                </span>
              </div>
              <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
                <Wallet className="w-5 h-5 pointer-events-none" />
              </div>
            </div>

            {/* Reconciliation completion percentages */}
            {(() => {
              const totalItems = transactions.length;
              const reconciledItems = transactions.filter(t => t.reconciled).length;
              const percent = totalItems > 0 ? Math.round((reconciledItems / totalItems) * 100) : 100;
              return (
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm border-l-4 border-l-emerald-600">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Reconciliation Level</span>
                    <span className="text-xl font-extrabold text-slate-900 tracking-tight">{percent}% Verified</span>
                    <span className="text-[10px] text-slate-400 font-medium">Matching physical Bank statements</span>
                  </div>
                  <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl">
                    <CheckCircle className="w-5 h-5 pointer-events-none" />
                  </div>
                </div>
              );
            })()}

            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-end">
              <button
                onClick={() => setShowBankForm(!showBankForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1 hover:cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Link Corporate Bank Account</span>
              </button>
            </div>
          </div>

          {showBankForm && (
            <form onSubmit={handleCreateBankAccount} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-slate-800 font-sans shadow-inner">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase text-slate-800">Secure link corporate treasury vault</span>
                <button type="button" onClick={() => setShowBankForm(false)} className="text-slate-400 hover:text-slate-650">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Financial Institution Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JPMorgan Chase"
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Official Account Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CH-29304-X"
                    value={bNo}
                    onChange={(e) => setBNo(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Opening Cash Balance ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1500000"
                    value={bBal}
                    onChange={(e) => setBBal(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Vault Currency</label>
                  <select
                    value={bCur}
                    onChange={(e) => setBCur(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-lg px-2 py-1.5 text-xs text-slate-800 hover:cursor-pointer"
                  >
                    <option value="INR">INR ($) - US Dollars</option>
                    <option value="EUR">EUR (€) - Euros</option>
                    <option value="GBP">GBP (£) - Sterling</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowBankForm(false)}
                  className="bg-white hover:bg-slate-100 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs rounded-lg font-bold"
                >
                  Link Bank Account
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Cash accounts list */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm h-fit">
              <div className="p-3 bg-slate-50 border-b border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-800">Linked Bank Accounts</span>
              </div>
              <div className="p-3 divide-y divide-slate-150">
                {(bankAccounts || []).map(b => {
                  const balance = b.balance ?? 0;
                  const accountNumber = b.accountNumber || (b as any).accountNum || "";
                  return (
                    <div key={b.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{b.name}</span>
                        <span className="text-[9.5px] text-slate-400 block font-mono">No: {accountNumber}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-900 block font-mono">₹{balance.toLocaleString()}</span>
                        <span className="text-[9px] text-indigo-600 uppercase font-bold tracking-wider">{b.currency} Vault</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reconciliation table match */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-800">Direct Statement Reconciliation Match Ledger</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs">
                  <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
                    <tr>
                      <th className="p-3">Reference Code</th>
                      <th className="p-3">Settlement Date</th>
                      <th className="p-3">Beneficiary Party / memo</th>
                      <th className="p-3 text-right">Settlement Amount</th>
                      <th className="p-3">Match Status</th>
                      <th className="p-3 text-center">Interactive reconcile controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-mono font-semibold text-slate-500">{t.id}</td>
                        <td className="p-3 font-mono">{t.date}</td>
                        <td className="p-3 text-slate-800 font-semibold">{t.description}</td>
                        <td className={`p-3 text-right font-bold font-mono ${t.amount >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                          {t.amount >= 0 ? `+₹${t.amount.toLocaleString()}` : `-₹${Math.abs(t.amount).toLocaleString()}`}
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                            t.reconciled
                              ? "bg-emerald-50 border-emerald-250 text-emerald-700"
                              : "bg-amber-50 border-amber-250 text-amber-700 animate-pulse"
                          }`}>
                            {t.reconciled ? "Reconciled" : "Pending Match"}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex justify-center items-center">
                            {!t.reconciled ? (
                              <button
                                onClick={() => onReconcileBankTransaction(t.id)}
                                className="bg-slate-900 text-white hover:bg-slate-850 font-bold text-[9.5px] px-2.5 py-1.5 rounded flex items-center gap-1 hover:cursor-pointer transition-colors"
                              >
                                Match Match Verify
                              </button>
                            ) : (
                              <span className="text-[10px] text-emerald-600 font-extrabold uppercase flex items-center gap-0.5">
                                <CheckCircle className="w-3.5 h-3.5" /> positive verified
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
