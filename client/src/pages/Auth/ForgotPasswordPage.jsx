import React, { useState } from "react";
import Logo from "../../components/Logo";
import { buildApiUrl } from "../../config/api";

export default function ForgotPasswordPage({ onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleBackToLogin = (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (typeof onBackToLogin === "function") {
      onBackToLogin();
      return;
    }
    window.location.assign("/login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(buildApiUrl("/api/auth/forgot-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Unable to send reset instructions.");
        return;
      }

      setMessage(
        data.message ||
          "If an account exists for that email, reset instructions have been sent."
      );
      setEmail("");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-2xl font-bold tracking-tight">Forgot Password</h1>
          <p className="text-sm text-slate-600">
            Enter your account email to receive password reset instructions.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#3B6EA5] hover:bg-[#2F5B8A] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? "Sending..." : "Send Reset Instructions"}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 text-center text-sm">
          <button
            type="button"
            onClick={handleBackToLogin}
            className="font-medium text-[#3B6EA5] hover:underline cursor-pointer"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
}