import React from "react";
import { Link } from "react-router-dom";

function WelcomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            <span className="text-lg font-semibold tracking-tight text-white">
              ZenFlow
            </span>
          </div>

          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto px-6 py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <span>Workspace &amp; Task Orchestration</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Plan projects, align your team, and ship work without friction.
            </h1>

            <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
              ZenFlow brings project boards, role-based access, deadlines, and
              team discussions into one focused workspace so every milestone stays
              on track.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Create Workspace
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 text-sm font-semibold rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 transition-colors"
              >
                Log In to Account
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Active Sprint
                  </p>
                  <h2 className="text-base font-semibold text-white mt-0.5">
                    ZenFlow Core Release
                  </h2>
                </div>
                <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  On Track
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Role Permissions &amp; Boards
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Admin, Project Manager &amp; Member flows
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">Ready</span>
                </div>

                <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Team Chat &amp; Alerts
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Real-time updates &amp; due-date tracking
                    </p>
                  </div>
                  <span className="text-xs text-indigo-400">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>ZenFlow</span>
          <span>Built for structured team execution</span>
        </div>
      </footer>
    </div>
  );
}

export default WelcomePage;