import React, { useState } from "react";
import Logo from "../components/Logo";
import { API_URL, buildApiUrl } from "../config/api";

export default function LoginPage({ onSuccess, onForgotPassword, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(buildApiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "Invalid email or password.");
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
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const googleAuthUrl = buildApiUrl("/api/auth/google");
    if (!API_URL) {
      setError("Missing VITE_API_URL configuration.");
      return;
    }
    window.location.assign(googleAuthUrl);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
        <button
          type="button"
          onClick={() => window.location.assign("/")}
          className="inline-flex items-center cursor-pointer"
        >
          <Logo size="md" variant="dark" />
        </button>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Sign In</h1>
          <p className="text-sm text-slate-600">
            Welcome back to ZenFlow. Enter your credentials to continue.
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
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  if (typeof onForgotPassword === "function") {
                    onForgotPassword();
                  } else {
                    window.location.assign("/forgot-password");
                  }
                }}
                className="text-xs font-medium text-[#3B6EA5] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#3B6EA5] hover:bg-[#2F5B8A] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="relative py-1 text-center text-xs text-slate-400">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition cursor-pointer"
        >
          Continue with Google
        </button>

        <div className="pt-2 border-t border-slate-100 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={() => {
              if (typeof onRegister === "function") {
                onRegister();
              } else {
                window.location.assign("/register");
              }
            }}
            className="font-medium text-[#3B6EA5] hover:underline cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}