import React from 'react';

export default function Logo({ size = 'md' }) {
  const iconSize = size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M24 6C14.0589 6 6 14.0589 6 24C6 29.5228 8.4876 34.4642 12.4038 37.7669L17.45 32.7207C14.7186 30.6921 13 27.5522 13 24C13 17.9249 17.9249 13 24 13C26.4853 13 28.7782 13.8242 30.6152 15.2132L26.5 19.3284H39V6.82843L35.565 10.2635C32.4561 7.60336 28.4192 6 24 6Z"
          fill="#2563EB"
        />
        <path
          d="M35.5962 10.2331L30.55 15.2793C33.2814 17.3079 35 20.4478 35 24C35 30.0751 30.0751 35 24 35C21.5147 35 19.2218 34.1758 17.3848 32.7868L21.5 28.6716H9V41.1716L12.435 37.7365C15.5439 40.3966 19.5808 42 24 42C33.9411 42 42 33.9411 42 24C42 18.4772 39.5124 13.5358 35.5962 10.2331Z"
          fill="#1E3A8A"
        />
      </svg>
      <span className={`${textSize} font-bold tracking-tight text-slate-900`}>
        ZENFLOW
      </span>
    </div>
  );
}