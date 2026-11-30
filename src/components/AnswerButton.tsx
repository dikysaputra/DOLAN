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
  A: { bg: 'bg-[#A5B4FC] hover:bg-[#93A4FB]', badge: 'bg-[#0F0F2E]/12 text-[#0F0F2E]' },
  B: { bg: 'bg-[#FDBA74] hover:bg-[#FCA952]', badge: 'bg-[#0F0F2E]/12 text-[#0F0F2E]' },
  C: { bg: 'bg-[#5EEAD4] hover:bg-[#3FE3CA]', badge: 'bg-[#0F0F2E]/12 text-[#0F0F2E]' },
  D: { bg: 'bg-[#F9A8D4] hover:bg-[#F78EC7]', badge: 'bg-[#0F0F2E]/12 text-[#0F0F2E]' },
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
    ringClass = 'ring-4 ring-white shadow-lg shadow-[#5EEAD4]/30';
  } else if (revealState === 'wrong') {
    ringClass = 'ring-4 ring-rose-500';
  } else if (revealState === 'dimmed') {
    opacityClass = 'opacity-45';
  } else if (selected) {
    ringClass = 'ring-4 ring-white scale-[1.01]';
  } else if (isTopSuggestion) {
    ringClass = 'ring-3 ring-[#F97316]';
  }

  if (layout === 'row') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`w-full min-h-[58px] rounded-2xl px-4 py-3 text-left text-[#0F0F2E] transition-all duration-150 active:scale-[0.98] flex items-center justify-between gap-3 ${palette.bg} ${ringClass} ${opacityClass} disabled:cursor-not-allowed`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-8 h-8 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${palette.badge}`}
          >
            {optionKey}
          </span>
          <span className="font-semibold text-[15px] leading-snug text-[#0F0F2E] break-words">
            {text}
          </span>
        </div>

        {typeof voteCount === 'number' && (
          <div className="flex items-center gap-1.5 shrink-0">
            {isTopSuggestion && (
              <span className="inline-flex items-center gap-1 bg-[#0F0F2E] text-[#FDBA74] text-[10px] font-bold px-2 py-0.5 rounded-lg whitespace-nowrap">
                <Sparkles className="w-3 h-3" />
                Saran
              </span>
            )}
            <span className="font-mono text-xs font-bold tabular-nums bg-white/60 text-[#0F0F2E] px-2.5 py-1 rounded-xl whitespace-nowrap">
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
      className={`min-h-[96px] rounded-2xl p-3.5 text-left text-[#0F0F2E] transition-all duration-150 active:scale-[0.97] flex flex-col justify-between shadow-md shadow-black/15 ${palette.bg} ${ringClass} ${opacityClass} disabled:cursor-not-allowed`}
    >
      <div className="flex items-center justify-between w-full">
        <span
          className={`w-7 h-7 rounded-lg font-display font-bold text-sm flex items-center justify-center ${palette.badge}`}
        >
          {optionKey}
        </span>

        {revealState === 'correct' && (
          <CheckCircle2 className="w-5 h-5 text-[#0F0F2E]" aria-label="Jawaban benar" />
        )}
        {revealState === 'wrong' && (
          <XCircle className="w-5 h-5 text-rose-700" aria-label="Jawaban salah" />
        )}
      </div>

      <span className="mt-2 font-display font-bold text-[15px] leading-snug text-[#0F0F2E] break-words">
        {text}
      </span>
    </button>
  );
};
