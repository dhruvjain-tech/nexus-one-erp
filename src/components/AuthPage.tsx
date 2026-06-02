/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, UserRole } from "../types";
import { Shield, Key, Mail, User as UserIcon, Building2, Eye, EyeOff, CheckCircle, ArrowRight } from "lucide-react";

interface AuthPageProps {
  onLoginSuccess: (user: User) => void;
}

export default function AuthPage({ onLoginSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState("jdhruv425@gmail.com");
  const [password, setPassword] = useState("password123");
  const [fullName, setFullName] = useState("Dhruv Patel");
  const [role, setRole] = useState<UserRole>(UserRole.CEO);
  const [companyName, setCompanyName] = useState("Nexus Global Conglomerate Inc.");
  
  // UI Helpers
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isForgotPassword) {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Reset password action failed.");
        setSuccess(data.message);
        setTimeout(() => {
          setIsForgotPassword(false);
          setIsLogin(true);
        }, 2000);
      } else if (isLogin) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Credentials invalid or expired.");
        
        onLoginSuccess(data);
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name: fullName, role }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration validation error.");
        
        setSuccess("Autonomous Account Created Successfully! Logging in...");
        setTimeout(() => {
          onLoginSuccess(data);
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected security ledger exception occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-container" className="min-h-screen flex items-center justify-center bg-slate-950 font-sans relative overflow-hidden">
      {/* Dynamic Background Mesh Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30"></div>
      
      {/* Decorative Orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-900/15 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-emerald-950/20 rounded-full blur-3xl"></div>

      <div className="z-10 w-full max-w-md p-2">
        <div id="auth-card" className="bg-slate-900/90 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-8 pb-4 text-center border-b border-slate-800">
            <div className="inline-flex p-3 bg-indigo-900/30 border border-indigo-500/30 rounded-xl mb-4">
              <Shield id="nexus-shield-logo" className="w-8 h-8 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white font-mono">NEXUS ONE</h1>
            <p className="text-slate-400 text-xs mt-1.5 uppercase font-mono tracking-widest">Autonomous Enterprise OS</p>
          </div>

          {/* Form Area */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div id="auth-error-banner" className="p-3 text-xs bg-red-950/40 border border-red-500/30 text-red-400 rounded-lg flex items-start gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div id="auth-success-banner" className="p-3 text-xs bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {isForgotPassword ? (
              // Forget Password Screen Description
              <div className="text-xs text-slate-400 mb-2 leading-relaxed">
                Provide your corporate email address and enter a new master password below to refresh your security credentials.
              </div>
            ) : null}

            {/* Fields */}
            {!isLogin && !isForgotPassword && (
              <>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Dhruv Patel"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Corporate Identity (Company)</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Nexus Global Inc."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Enterprise Role Assignment</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    {Object.values(UserRole).map((r) => (
                      <option key={r} value={r} className="bg-slate-900 text-slate-200">
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Corporate Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@corporatedomain.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  {isForgotPassword ? "New Password" : "Master Password"}
                </label>
                {isLogin && !isForgotPassword && (
                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(true)}
                    className="text-xs text-indigo-400 hover:underline hover:cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-805 text-white font-medium text-sm py-2 px-4 rounded-lg mt-2 flex items-center justify-center gap-2 hover:cursor-pointer transition-colors active:scale-98"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>
                    {isForgotPassword ? "Update Credentials" : isLogin ? "Initiate Session" : "Create Master Node"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Navigation */}
          <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800/60 text-center text-xs text-slate-500">
            {isForgotPassword ? (
              <button onClick={() => { setIsForgotPassword(false); setIsLogin(true); setError(null); }} className="text-indigo-400 hover:underline hover:cursor-pointer">
                Back to Master Sign In
              </button>
            ) : isLogin ? (
              <div>
                First time deploying Nexus?{" "}
                <button onClick={() => { setIsLogin(false); setError(null); }} className="text-indigo-400 font-medium hover:underline hover:cursor-pointer">
                  Provision Corporate Account
                </button>
              </div>
            ) : (
              <div>
                Already have active credentials?{" "}
                <button onClick={() => { setIsLogin(true); setError(null); }} className="text-indigo-400 font-medium hover:underline hover:cursor-pointer">
                  Initiate Secure Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
