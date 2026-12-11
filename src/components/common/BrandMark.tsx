import React from 'react';

export const BrandMark: React.FC<{ size?: 'sm' | 'md' | 'lg'; showTagline?: boolean }> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} relative rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm overflow-hidden`}
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
          <defs>
            <linearGradient id="g360-learn" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="g360-care" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="g360-connect" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <path d="M20 5 A15 15 0 0 1 34 17" fill="none" stroke="url(#g360-learn)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M33 24 A15 15 0 0 1 13 33" fill="none" stroke="url(#g360-care)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8 29 A15 15 0 0 1 14 7" fill="none" stroke="url(#g360-connect)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="20" cy="20" r="4.5" fill="#0F172A" />
        </svg>
      </div>
      <div>
        <div className={`font-display font-extrabold tracking-tight text-slate-900 flex items-center gap-1 ${titleSize}`}>
          <span>GROWTH</span>
          <span className="bg-gradient-to-r from-blue-600 via-emerald-600 to-purple-600 bg-clip-text text-transparent">
            360
          </span>
        </div>
        {showTagline && (
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500 font-medium">
            Understand · Care · Connect · Nurture
          </p>
        )}
      </div>
    </div>
  );
};
