import React, { useState } from 'react';
import Logo from '../../components/Logo';
import { useNotification } from '../../context/NotificationContext';
import { api } from '../../services/Api';

export default function ForgotPasswordPage({ onBackToLogin }) {
  const { showToast } = useNotification();

  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase(),
      });
      showToast(
        res?.message || 'Reset code sent. Check your email or server log.',
        'success'
      );
      setStep('reset');
    } catch (err) {
      showToast(
        err?.message || 'Unable to process request right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email.trim() || !code.trim() || !newPassword) return;

    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: email.trim().toLowerCase(),
        code: code.trim(),
        newPassword,
      });
      showToast(
        res?.message || 'Password updated. Please sign in.',
        'success'
      );
      onBackToLogin?.();
    } catch (err) {
      showToast(
        err?.message || 'Unable to reset password right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200/80 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Logo size="md" />
          <button
            type="button"
            onClick={onBackToLogin}
            className="text-xs font-medium text-slate-500 hover:text-[#1E3A8A] transition cursor-pointer"
          >
            ← Back to Sign In
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {step === 'request' ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {step === 'request'
              ? 'Enter your account email to receive a password reset code.'
              : 'Enter the reset code and choose a new password.'}
          </p>
        </div>

        {step === 'request' ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
            >
              {submitting ? 'Sending code...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Reset Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit code"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
            >
              {submitting ? 'Updating password...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}