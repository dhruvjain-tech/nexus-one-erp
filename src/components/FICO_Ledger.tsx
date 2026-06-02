/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// TEST_SAVE_SUCCESS
import React, { useState } from "react";
import { User } from "../types";
import { canPerformAction } from "../accessControl";
import { ERPPermission } from "../permissions";
import { 
  Building, 
  Search, 
  Filter, 
  Plus, 
  Trash2,
  Edit3, 
  ListOrdered,
  X,
  CreditCard,
  DollarSign
} from "lucide-react";

interface FicoAccount {
  id: string;
  name: string;
  category: "Asset" | "Liability" | "Equity" | "Revenue" | "Expense" | string;
  balance: number;
  archived?: boolean;
}

interface FICO_LedgerProps {
  user: User;
  accounts: FicoAccount[];
  onCreateAccount: (acc: { id: string; name: string; category: string; balance: number }) => Promise<void>;
  onEditAccount: (id: string, updated: Partial<FicoAccount>) => Promise<void>;
  onArchiveAccount: (id: string) => Promise<void>;
  onSelectAccountTransactions: (accountId: string) => void;
}

export default function FICO_Ledger({
  user,
  accounts,
  onCreateAccount,
  onEditAccount,
  onArchiveAccount,
  onSelectAccountTransactions
}: FICO_LedgerProps) {

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // Creation state
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState("Asset");
  const [newBal, setNewBal] = useState("");

  // Editing state
  const [editName, setEditName] = useState("");
  const [editCat, setEditCat] = useState("Asset");
  const [editBal, setEditBal] = useState("");

  const filteredAccounts = accounts.filter(acc => {
    if (acc.archived) return false;
    const matchesSearch = acc.id.includes(search) || acc.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "All" || acc.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId || !newName.trim()) return;
    await onCreateAccount({
      id: newId,
      name: newName,
      category: newCat,
      balance: parseFloat(newBal) || 0
    });
    setNewId("");
    setNewName("");
    setNewBal("");
    setShowAddForm(false);
  };

  const handleStartEdit = (acc: FicoAccount) => {
    setEditingAccountId(acc.id);
    setEditName(acc.name);
    setEditCat(acc.category);
    setEditBal(acc.balance.toString());
  };

  const handleSaveEdit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    await onEditAccount(id, {
      name: editName,
      category: editCat,
      balance: parseFloat(editBal) || 0
    });
    setEditingAccountId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Action Bar */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Account Code or Name (e.g. 101000, Cash)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs px-9 py-2.5 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Category Dropdown Selector */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs px-2.5 py-2.5 rounded-lg text-slate-600 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 hover:cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Asset">Asset</option>
              <option value="Liability">Liability</option>
              <option value="Equity">Equity</option>
              <option value="Revenue">Revenue</option>
              <option value="Expense">Expense</option>
            </select>
          </div>
        </div>

        {canPerformAction(user.role, ERPPermission.CREATE_ACCOUNT) && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-650 hover:to-blue-650 text-white text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-bold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
        )}
      </div>

      {/* Creation form collapsed dropdown display drawer */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4 font-sans text-slate-800">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wide flex items-center gap-1.5">
              <Building className="w-4 h-4 text-indigo-600" /> Commit New General Ledger (GL) Account
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Account Code (SAP format)</label>
              <input
                type="text"
                required
                placeholder="e.g. 101000"
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Account Description</label>
              <input
                type="text"
                required
                placeholder="e.g. Chase Corporate Operating Ledger"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Account Category</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:cursor-pointer"
              >
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Revenue">Revenue</option>
                <option value="Expense">Expense</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Initial Opening Balance ($)</label>
              <input
                type="number"
                placeholder="e.g. 5000"
                value={newBal}
                onChange={(e) => setNewBal(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-white hover:bg-slate-100 hover:text-slate-800 px-4 py-2 text-xs rounded-lg border border-slate-200 text-slate-500"
            >
              Discard
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-4 py-2 text-xs rounded-lg font-bold"
            >
              Add G/L Account
            </button>
          </div>
        </form>
      )}

      {/* Main ledger table display */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
            <ListOrdered className="w-4 h-4 text-indigo-600" /> Chart of Accounts Registry Summary
          </span>
          <span className="text-[10px] text-slate-400 font-sans font-semibold">
            Showing {filteredAccounts.length} system accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#FAFBFD] text-slate-500 text-[10px] border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">G/L Account Code</th>
                <th className="p-3">G/L Description</th>
                <th className="p-3">Ledger Class</th>
                <th className="p-3 text-right">System Balance</th>
                <th className="p-3 text-center">Execute operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400 font-semibold">No operational master accounts match this query</td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const isEditing = editingAccountId === acc.id;
                  return (
                    <tr key={acc.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Code */}
                      <td className="p-3 font-bold font-mono text-indigo-700">{acc.id}</td>

                      {/* Name/Edit Input */}
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="bg-white border border-slate-250 px-2 py-1 text-xs rounded text-slate-800 font-sans font-medium outline-none focus:ring-1 focus:ring-indigo-500 w-full max-w-xs"
                          />
                        ) : (
                          <span className="font-semibold text-slate-800">{acc.name}</span>
                        )}
                      </td>

                      {/* Category */}
                      <td className="p-3">
                        {isEditing ? (
                          <select
                            value={editCat}
                            onChange={(e) => setEditCat(e.target.value)}
                            className="bg-white border border-slate-250 px-2 py-1 text-xs rounded text-slate-600 font-sans font-medium outline-none hover:cursor-pointer"
                          >
                            <option value="Asset">Asset</option>
                            <option value="Liability">Liability</option>
                            <option value="Equity">Equity</option>
                            <option value="Revenue">Revenue</option>
                            <option value="Expense">Expense</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center gap-1 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            acc.category === "Asset"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : acc.category === "Liability"
                              ? "bg-rose-50 border-rose-200 text-rose-700"
                              : acc.category === "Revenue"
                              ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                              : "bg-slate-100 border-slate-200 text-slate-600"
                          }`}>
                            {acc.category.toUpperCase()}
                          </span>
                        )}
                      </td>

                      {/* Balance */}
                      <td className="p-3 text-right font-mono font-bold text-xs text-slate-900">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editBal}
                            onChange={(e) => setEditBal(e.target.value)}
                            className="bg-white border border-slate-250 px-2 py-1 text-xs rounded text-slate-800 font-mono text-right outline-none focus:ring-1 focus:ring-indigo-500 max-w-28"
                          />
                        ) : (
                          `₹${acc.balance.toLocaleString()}`
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={(e) => handleSaveEdit(e, acc.id)}
                                className="bg-indigo-600 text-white px-2 py-1 rounded text-[10px] font-bold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingAccountId(null)}
                                className="bg-slate-200 text-slate-600 px-2 py-1 rounded text-[10px] font-bold"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              {canPerformAction(user.role, ERPPermission.EDIT_ACCOUNT) && (
                                <button
                                  onClick={() => handleStartEdit(acc)}
                                  className="text-slate-500 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-slate-150 transition-colors cursor-pointer"
                                  title="Edit Ledger Account Data"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <button
                                onClick={() => onSelectAccountTransactions(acc.id)}
                                className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold p-1 rounded hover:bg-indigo-50 cursor-pointer"
                                title="List journal transactions associated with this account"
                              >
                                View Entries
                              </button>

                              {canPerformAction(user.role, ERPPermission.ARCHIVE_ACCOUNT) && (
                                <button
                                  onClick={() => onArchiveAccount(acc.id)}
                                  className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-slate-150 transition-colors cursor-pointer"
                                  title="Archive Ledger Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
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
