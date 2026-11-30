import React from 'react';
import { Timer } from './Timer';
import type { BloomLevel } from '../types';

interface QuestionCardProps {
  questionText: string;
  subject?: string;
  bloom?: BloomLevel;
  secondsLeft?: number;
  totalSeconds?: number;
  showTimer?: boolean;
  variant?: 'dark' | 'light';
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionText,
  subject,
  bloom,
  secondsLeft,
  totalSeconds,
  showTimer = true,
  variant = 'dark',
}) => {
  const isDark = variant === 'dark';

  return (
    <div
      className={`rounded-3xl p-5 transition-all ${
        isDark
          ? 'bg-[#191945] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.28)]'
          : 'bg-white border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.06)]'
      }`}
    >
      {(subject || bloom) && (
        <div
          className={`flex items-center gap-2 text-xs font-medium mb-3 ${
            isDark ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          {subject && <span>{subject}</span>}
          {subject && bloom && <span aria-hidden="true">·</span>}
          {bloom && <span>Level {bloom}</span>}
        </div>
      )}

      <p
        className={`font-display text-[18px] leading-[1.45] font-semibold tracking-tight ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}
      >
        {questionText}
      </p>

      {showTimer && typeof secondsLeft === 'number' && typeof totalSeconds === 'number' && (
        <div className="mt-4 pt-3.5 border-t border-white/10">
          <Timer secondsLeft={secondsLeft} totalSeconds={totalSeconds} />
        </div>
      )}
    </div>
  );
};
