"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { ArrowRight, Mail, Lock, User, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function LoginPage() {
  const { login, signUp } = useAuth();
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      if (activeTab === "login") {
        await login(email, password);
      } else {
        if (!name) {
          toast.error("Please enter your full name");
          setLoading(false);
          return;
        }
        await signUp(name, email, password);
      }
    } finally {
      setLoading(false);
    }
  };

  // Check if Supabase keys are missing
  const isSupabaseConfigured = !!supabase;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-6 sm:p-12 select-none relative">
      {/* Back to Editor (Top Left) */}
      <Link 
        href="/" 
        className="absolute top-6 left-6 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5 hover:underline cursor-pointer"
      >
        <ArrowRight className="h-3.5 w-3.5 rotate-180" />
        Back to Editor
      </Link>

      <div className="w-full max-w-[420px] flex flex-col gap-6">
        
        {/* Logo Branding */}
        <div className="text-center flex flex-col gap-1 mt-4">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground leading-none">
              Resume Studio
            </h1>
          </Link>
          <p className="text-xs text-muted-foreground font-medium">
            Build premium and ATS-friendly resumes
          </p>
        </div>

        {/* Supabase Missing Configuration Notice */}
        {!isSupabaseConfigured && (
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-500 flex gap-3 text-xs leading-relaxed shadow-xs">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Supabase Config Missing:</span> Running in local mock mode. You can log in using any email and password.
            </div>
          </div>
        )}

        {/* Form Card */}
        <div className="bg-card border border-border rounded-2xl shadow-lg p-6 sm:p-8 flex flex-col gap-6 transition-all duration-300">
          
          {/* Tabs */}
          <div className="flex border-b border-border/80">
            <button
              onClick={() => {
                setActiveTab("login");
                setPassword("");
              }}
              className={`flex-1 pb-3.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 text-center relative cursor-pointer ${
                activeTab === "login"
                  ? "border-foreground text-foreground font-extrabold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setPassword("");
              }}
              className={`flex-1 pb-3.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 text-center relative cursor-pointer ${
                activeTab === "signup"
                  ? "border-foreground text-foreground font-extrabold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Auth Form */}
          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            {activeTab === "signup" && (
              <div className="flex flex-col gap-1.5">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="form-label">Work Email</label>
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="form-label">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2 h-10 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? "Processing..." : activeTab === "login" ? "Access Workspace" : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
