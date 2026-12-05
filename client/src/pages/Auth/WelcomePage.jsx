import React from 'react';

import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';

export default function WelcomePage({ onGoToLogin, onGoToSignup }) {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    if (typeof onGoToLogin === 'function') {
      onGoToLogin();
      return;
    }
    navigate('/login');
  };

  const handleSignupClick = () => {
    if (typeof onGoToSignup === 'function') {
      onGoToSignup();
      return;
    }
    navigate('/register');
  };

  return (
    <AuthLayout showTopLogo maxWidthClass="max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-4">
        {/* Left Column: Headline, Description & Buttons */}
        <div className="lg:col-span-7 space-y-5">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] leading-[1.15] tracking-tight">
            Welcome to ZenFlow:
            <span className="block">Manage Your Projects</span>
            <span className="block">and Teams with Ease.</span>
          </h1>

          <p className="text-slate-600 text-base sm:text-[17px] leading-relaxed max-w-xl">
            Organize tasks, track progress, and collaborate seamlessly - all on one platform.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleLoginClick}
              className="px-8 py-3 rounded-lg bg-[#3B6EA5] hover:bg-[#2F5B8A] text-white text-xs font-semibold tracking-wider uppercase shadow-sm transition cursor-pointer"
            >
              LOGIN
            </button>

            <button
              type="button"
              onClick={handleSignupClick}
              className="px-8 py-3 rounded-lg bg-white hover:bg-slate-50 text-[#1E3A5F] border border-[#3B6EA5]/60 text-xs font-semibold tracking-wider uppercase transition cursor-pointer"
            >
              SIGN UP
            </button>
          </div>
        </div>

        {/* Right Column: Team Collaboration Illustration */}
        <div className="lg:col-span-5 flex justify-center">
          <svg
            className="w-full max-w-sm h-auto"
            viewBox="0 0 380 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Team collaborating on project timeline and analytics"
          >
            <circle cx="82" cy="145" r="26" fill="#E2E8F0" />
            <circle cx="82" cy="145" r="11" fill="#F8FAFC" />
            <circle cx="318" cy="95" r="22" fill="#E2E8F0" />
            <circle cx="318" cy="95" r="9" fill="#F8FAFC" />

            <rect x="85" y="42" width="96" height="72" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            <rect x="97" y="84" width="12" height="18" rx="2" fill="#64748B" />
            <rect x="115" y="72" width="12" height="30" rx="2" fill="#3B6EA5" />
            <rect x="133" y="62" width="12" height="40" rx="2" fill="#1E3A8A" />
            <rect x="151" y="55" width="12" height="47" rx="2" fill="#2563EB" />

            <rect x="188" y="54" width="122" height="92" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            <rect x="188" y="54" width="122" height="16" rx="6" fill="#3B6EA5" />
            <circle cx="198" cy="62" r="2.5" fill="#FFFFFF" />
            <circle cx="206" cy="62" r="2.5" fill="#FFFFFF" />
            <rect x="202" y="82" width="26" height="14" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
            <rect x="248" y="80" width="44" height="14" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
            <rect x="248" y="104" width="44" height="14" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
            <path d="M228 89H248M238 89V111H248" stroke="#64748B" strokeWidth="1.5" />

            <rect x="216" y="142" width="54" height="44" rx="5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
            <path d="M225 156L228 159L233 153" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="238" y1="156" x2="260" y2="156" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <path d="M225 171L228 174L233 168" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="238" y1="171" x2="260" y2="171" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />

            <circle cx="256" cy="30" r="8" fill="#1E293B" />
            <path d="M242 54C242 45 248 40 256 40C264 40 270 45 270 54H242Z" fill="#2563EB" />

            <circle cx="105" cy="148" r="8" fill="#1E293B" />
            <path d="M92 178C92 165 98 158 106 158C114 158 120 165 120 178H92Z" fill="#94A3B8" />
            <path d="M84 218V178H126V218" stroke="#475569" strokeWidth="3" />
            <line x1="76" y1="184" x2="156" y2="184" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="118" y="170" width="24" height="14" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />

            <circle cx="174" cy="126" r="8.5" fill="#1E293B" />
            <path d="M159 188L163 140C164 136 168 135 174 135C180 135 184 136 185 140L189 188H159Z" fill="#1E3A8A" />
            <path d="M184 142L204 118" stroke="#1E3A8A" strokeWidth="4" strokeLinecap="round" />
            <line x1="167" y1="188" x2="165" y2="234" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="181" y1="188" x2="183" y2="234" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />

            <circle cx="286" cy="156" r="8" fill="#1E293B" />
            <path d="M273 184C273 172 279 166 286 166C293 166 299 172 299 184H273Z" fill="#3B6EA5" />
            <path d="M268 218V184H304V218" stroke="#475569" strokeWidth="3" />
            <line x1="234" y1="184" x2="312" y2="184" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />

            <circle cx="326" cy="134" r="8.5" fill="#1E293B" />
            <path d="M312 188L315 147C316 144 320 143 326 143C332 143 336 144 337 147L340 188H312Z" fill="#2563EB" />
            <line x1="320" y1="188" x2="319" y2="234" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="332" y1="188" x2="333" y2="234" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />

            <line x1="56" y1="235" x2="354" y2="235" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </AuthLayout>
  );
}