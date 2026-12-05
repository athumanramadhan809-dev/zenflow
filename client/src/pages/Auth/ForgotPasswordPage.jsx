import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

const handleBackToLogin = (e) => {
  e.preventDefault();
  try {
    navigate("/login", { replace: false });
  } catch {
    window.location.assign("/login");
  }
};
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Tafadhali weka barua pepe yako.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = API_BASE
        ? `${API_BASE}/api/auth/forgot-password`
        : "/api/auth/forgot-password";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data.message || "Imeshindikana kutuma maombi ya kubadili nenosiri."
        );
        return;
      }

      setMessage(
        data.message ||
          "Kama barua pepe imesajiliwa, maelekezo ya kuweka nenosiri jipya yametumwa."
      );
      setEmail("");
    } catch {
      setError(
        "Hitilafu ya mtandao au server haikupatikana. Jaribu tena baadaye."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
        <div className="space-y-3">
          <Link to="/" className="inline-flex">
            <Logo size="md" variant="dark" />
          </Link>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Forgot Password
            </h1>
            <p className="text-sm text-slate-600">
              Weka barua pepe ya akaunti yako ya ZenFlow ili kupokea kiungo au
              maelekezo ya kuweka nenosiri jipya.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3B6EA5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#3B6EA5] hover:bg-[#2F5B8A] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
          >
            {loading ? "Inatuma..." : "Send Reset Instructions"}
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