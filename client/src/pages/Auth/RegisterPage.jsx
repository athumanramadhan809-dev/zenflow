import React, { useState } from "react";
// KUMBUKA: Kama folda la Auth lipo ndani ya 'src/pages/Auth', tumia "../../components/Logo"
// Kama folda la Auth lipo moja kwa moja ndani ya 'src/Auth', tumia "../components/Logo"
import Logo from "../../components/Logo"; 

export default function RegisterPage({ onSuccess, onLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Project Manager");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Inasoma VITE_API_URL kutoka Vercel na kuondoa '/' ya mwisho kama ipo
  const getApiUrl = (endpoint) => {
    const baseUrl = (import.meta.env.VITE_API_URL || "https://zenflow-api-rnuv.onrender.com")
      .trim()
      .replace(/\/+$/, "");
    return `${baseUrl}${endpoint}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setError("Please fill in your name, email, and password.");
      return;
    }

    setLoading(true);
    try {
      // Hapa tunalazimisha kwenda /api/auth/register kwenye Render
      const res = await fetch(getApiUrl("/api/auth/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: cleanName,
          email: cleanEmail,
          role,
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "Unable to create account.");
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (typeof onSuccess === "function") {
        onSuccess(data);
      } else {
        window.location.assign("/dashboard");
      }
    } catch (err) {
      console.error("Register error:", err);
      setError("Unable to connect to server. Please check your internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    window.location.assign(getApiUrl("/api/auth/google"));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="inline-flex items-center cursor-pointer"
          >
            <Logo size="md" variant="dark" />
          </button>
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            ← Back
          </button>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Create your ZenFlow account</h1>
          <p className="text-sm text-slate-600">
            Sign up with your details or continue with Google.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              FULL NAME
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Halima Saidi"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              EMAIL ADDRESS
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="halima@zenflow.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-role"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              ROLE
            </label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            >
              <option value="Project Manager">Project Manager</option>
              <option value="Team Lead">Team Lead</option>
              <option value="Member">Member</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              PASSWORD
            </label>
            <input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="relative py-1 text-center text-xs text-slate-400">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          className="w-full rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition cursor-pointer"
        >
          Continue with Google
        </button>

        <div className="pt-2 border-t border-slate-100 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => {
              if (typeof onLogin === "function") {
                onLogin();
              } else {
                window.location.assign("/login");
              }
            }}
            className="font-medium text-[#0066CC] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}