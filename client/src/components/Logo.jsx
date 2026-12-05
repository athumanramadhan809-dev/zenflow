import React from "react";

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="h-2.5 w-2.5 rounded-full bg-indigo-500 shrink-0"
        aria-hidden="true"
      />
      <span className="text-lg font-semibold tracking-tight text-white">
        ZenFlow
      </span>
    </span>
  );
}

export default Logo;