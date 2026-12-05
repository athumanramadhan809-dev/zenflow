import React from "react";

export default function Logo({
  size = "md",
  variant = "dark",
  showText = true,
  className = "",
}) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-11 w-11",
  };

  const titleSizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-2xl",
  };

  const isLight = variant === "light";

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none group ${className}`}
    >
      {/* Unique ZenFlow Mark: Connected flow nodes inside a rounded frame */}
      <svg
        className={`${iconSizes[size] || iconSizes.md} shrink-0 transition-transform duration-200 group-hover:scale-[1.03]`}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="zenflowGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#3B6EA5" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>

        {/* Outer Frame */}
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="11"
          fill="url(#zenflowGrad)"
        />

        {/* Flow Paths Connecting Team & Task Nodes */}
        <path
          d="M12 13H24.5C26.433 13 28 14.567 28 16.5C28 18.433 26.433 20 24.5 20H15.5C13.567 20 12 21.567 12 23.5C12 25.433 13.567 27 15.5 27H28"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Anchor Nodes */}
        <circle cx="12" cy="13" r="3" fill="#E0F2FE" />
        <circle cx="28" cy="27" r="3" fill="#BAE6FD" />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-tight ${
              titleSizes[size] || titleSizes.md
            } ${isLight ? "text-white" : "text-[#0F172A]"}`}
          >
            Zen<span className={isLight ? "text-sky-300" : "text-[#3B6EA5]"}>Flow</span>
          </span>
        </span>
      )}
    </span>
  );
}