import React from 'react';
import Logo from '../components/Logo';

export default function AuthLayout({
  children,
  showTopLogo = false,
  onLogoClick,
  maxWidthClass = 'max-w-4xl',
}) {
  return (
    <div className="min-h-screen bg-[#CBD5E1] flex flex-col items-center justify-center p-4 sm:p-8">
      <div
        className={`w-full ${maxWidthClass} bg-[#F8FAFC] rounded-2xl shadow-xl border border-slate-200/80 px-6 py-8 sm:px-12 flex flex-col justify-between`}
      >
        {showTopLogo && (
          <div className="mb-5">
            {onLogoClick ? (
              <button
                type="button"
                onClick={onLogoClick}
                className="focus:outline-none cursor-pointer"
                title="Back to Welcome"
              >
                <Logo size="lg" />
              </button>
            ) : (
              <Logo size="lg" />
            )}
          </div>
        )}

        <div className="flex-1">{children}</div>

        <footer className="mt-6 pt-3 text-center">
          <p className="text-xs text-slate-500">
            © 2026 ZENFLOW. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}