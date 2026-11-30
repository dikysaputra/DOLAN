import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  progressPercent: number;
  accentColor: 'blue' | 'orange' | 'teal';
}

const BAR_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: 'bg-[#2F5FE8]',
  orange: 'bg-[#F97316]',
  teal: 'bg-teal-500',
};

const SUBTEXT_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: 'text-[#2F5FE8]',
  orange: 'text-[#EA580C]',
  teal: 'text-teal-700',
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
    <div className="bg-white rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.05)] border border-slate-100 flex flex-col justify-between min-w-0">
      <span className="text-[11px] font-medium text-slate-500 leading-tight truncate">{label}</span>
      <div className="mt-1.5 flex items-baseline gap-1 min-w-0">
        <span className="font-display text-xl font-bold text-slate-900 tabular-nums tracking-tight">
          {value}
        </span>
      </div>
      <span className={`text-[11px] font-semibold mt-0.5 truncate ${SUBTEXT_COLORS[accentColor]}`}>
        {subtext}
      </span>
      <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[accentColor]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
