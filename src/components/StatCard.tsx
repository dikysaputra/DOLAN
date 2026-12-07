import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  progressPercent: number;
  accentColor: 'blue' | 'orange' | 'teal';
}

const BAR_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: 'bg-[#315FE5]',
  orange: 'bg-[#FF8218]',
  teal: 'bg-[#39C6B7]',
};

const SUBTEXT_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: 'text-[#315FE5]',
  orange: 'text-[#EA580C]',
  teal: 'text-[#0F766E]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  progressPercent,
  accentColor,
}) => {
  const clamped = Math.min(100, Math.max(8, progressPercent));

  return (
    <div className="bg-white rounded-2xl p-3 shadow-[0_3px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 flex flex-col justify-between min-w-0">
      <span className="text-[11px] font-medium text-slate-500 leading-tight truncate">
        {label}
      </span>
      <div className="mt-1 flex items-baseline gap-1 min-w-0">
        <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums tracking-tight">
          {value}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[accentColor]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className={`text-[10.5px] font-semibold mt-1.5 truncate ${SUBTEXT_COLORS[accentColor]}`}>
        {subtext}
      </span>
    </div>
  );
};
