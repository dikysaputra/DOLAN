import React from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  secondsLeft: number;
  totalSeconds: number;
  compact?: boolean;
  labelPrefix?: string;
}

export const Timer: React.FC<TimerProps> = ({
  secondsLeft,
  totalSeconds,
  compact = false,
  labelPrefix = 'sisa',
}) => {
  const ratio = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const isUrgent = secondsLeft <= 5;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold tabular-nums transition-colors ${
          isUrgent
            ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
            : 'bg-white/10 text-[#FDBA74] border border-white/10'
        }`}
        aria-live="polite"
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{secondsLeft} dtk</span>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-slate-300 flex items-center gap-1.5">
          <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-rose-400 animate-pulse' : 'text-[#5EEAD4]'}`} />
          <span>Lihat juga di smartboard</span>
        </span>
        <span
          className={`font-mono font-bold tabular-nums ${
            isUrgent ? 'text-rose-300' : 'text-[#FDBA74]'
          }`}
        >
          {labelPrefix} {secondsLeft} detik
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isUrgent ? 'bg-rose-400' : 'bg-[#F97316]'
          }`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
};
