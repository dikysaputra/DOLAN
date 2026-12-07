import React from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import type { OptionKey } from '../types';

interface AnswerButtonProps {
  optionKey: OptionKey;
  text: string;
  onClick: () => void;
  disabled?: boolean;
  selected?: boolean;
  isCorrect?: boolean;
  revealState?: 'idle' | 'correct' | 'wrong' | 'dimmed';
  voteCount?: number;
  isTopSuggestion?: boolean;
  layout?: 'grid' | 'row';
}

const OPTION_STYLES: Record<OptionKey, { bg: string; badge: string }> = {
  A: { bg: 'bg-[#A9B5F8] hover:bg-[#97A5F6]', badge: 'bg-[#10112F]/12 text-[#10112F]' },
  B: { bg: 'bg-[#FFBC79] hover:bg-[#FFA957]', badge: 'bg-[#10112F]/12 text-[#10112F]' },
  C: { bg: 'bg-[#59E2CF] hover:bg-[#3FD8C3]', badge: 'bg-[#10112F]/12 text-[#10112F]' },
  D: { bg: 'bg-[#F2A2D1] hover:bg-[#EE8CC5]', badge: 'bg-[#10112F]/12 text-[#10112F]' },
};

export const AnswerButton: React.FC<AnswerButtonProps> = ({
  optionKey,
  text,
  onClick,
  disabled = false,
  selected = false,
  revealState = 'idle',
  voteCount,
  isTopSuggestion = false,
  layout = 'grid',
}) => {
  const palette = OPTION_STYLES[optionKey];

  let ringClass = '';
  let opacityClass = '';

  if (revealState === 'correct') {
    ringClass = 'ring-4 ring-white shadow-lg shadow-[#59E2CF]/30';
  } else if (revealState === 'wrong') {
    ringClass = 'ring-4 ring-rose-500';
  } else if (revealState === 'dimmed') {
    opacityClass = 'opacity-45';
  } else if (selected) {
    ringClass = 'ring-4 ring-white scale-[0.98]';
  } else if (isTopSuggestion) {
    ringClass = 'ring-3 ring-[#FF8218]';
  }

  if (layout === 'row') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`w-full min-h-[58px] rounded-2xl px-4 py-3 text-left text-[#10112F] transition-all duration-150 active:scale-[0.98] flex items-center justify-between gap-3 cursor-pointer ${palette.bg} ${ringClass} ${opacityClass} disabled:cursor-not-allowed`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-8 h-8 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${palette.badge}`}
          >
            {optionKey}
          </span>
          <span className="font-semibold text-[15px] leading-snug text-[#10112F] break-words">
            {text}
          </span>
        </div>

        {typeof voteCount === 'number' && (
          <div className="flex items-center gap-1.5 shrink-0">
            {isTopSuggestion && (
              <span className="inline-flex items-center gap-1 bg-[#10112F] text-[#FFBC79] text-[10px] font-bold px-2 py-0.5 rounded-lg whitespace-nowrap">
                <Sparkles className="w-3 h-3" />
                Saran
              </span>
            )}
            <span className="font-mono text-xs font-bold tabular-nums bg-white/60 text-[#10112F] px-2.5 py-1 rounded-xl whitespace-nowrap">
              {voteCount} suara
            </span>
          </div>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative min-h-[132px] rounded-2xl p-4 text-center text-[#10112F] transition-all duration-150 active:scale-[0.97] flex flex-col items-center justify-center gap-1.5 shadow-md shadow-black/15 cursor-pointer ${palette.bg} ${ringClass} ${opacityClass} disabled:cursor-not-allowed`}
    >
      {(revealState === 'correct' || revealState === 'wrong') && (
        <div className="absolute top-2.5 right-2.5">
          {revealState === 'correct' && (
            <CheckCircle2 className="w-5 h-5 text-[#10112F]" aria-label="Jawaban benar" />
          )}
          {revealState === 'wrong' && (
            <XCircle className="w-5 h-5 text-rose-700" aria-label="Jawaban salah" />
          )}
        </div>
      )}

      <span className="font-display font-extrabold text-[26px] leading-none text-[#10112F]">
        {optionKey}
      </span>

      <span className="font-display font-semibold text-[15px] leading-snug text-[#10112F] break-words">
        {text}
      </span>
    </button>
  );
};
