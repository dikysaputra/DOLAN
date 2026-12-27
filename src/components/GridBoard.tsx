import React from 'react';
import { Lock, Sprout, Wheat } from 'lucide-react';
import type { GridTile, TeamId } from '../types';

interface GridBoardProps {
  grid: GridTile[][];
  availableCoords: Set<string>;
  selectedCoord: string | null;
  onSelectTile: (tile: GridTile) => void;
  disabled?: boolean;
}

const TEAM_COLORS: Record<TeamId, { bg: string; text: string; circleBg: string }> = {
  A: { bg: 'bg-[#E5484D]', text: 'text-white', circleBg: 'bg-white text-[#E5484D]' },
  B: { bg: 'bg-[#3E63DD]', text: 'text-white', circleBg: 'bg-white text-[#3E63DD]' },
  C: { bg: 'bg-[#30A46C]', text: 'text-white', circleBg: 'bg-white text-[#30A46C]' },
  D: { bg: 'bg-[#F5A524]', text: 'text-[#10112F]', circleBg: 'bg-white text-[#9A5B00]' },
};

export const GridBoard: React.FC<GridBoardProps> = ({
  grid,
  availableCoords,
  selectedCoord,
  onSelectTile,
  disabled = false,
}) => {
  return (
    <div
      className="grid grid-cols-5 gap-2 w-full bg-[#14143A] p-2.5 rounded-3xl border border-white/10 shadow-xl shadow-black/25"
      role="grid"
      aria-label="Papan sawah 5 kali 5"
    >
      {grid.map((row) =>
        row.map((tile) => {
          const coordKey = `${tile.row}-${tile.col}`;
          const isAvailable = availableCoords.has(coordKey);
          const isSelected = selectedCoord === coordKey;
          const teamStyle = tile.owner ? TEAM_COLORS[tile.owner] : null;

          if (tile.owner && teamStyle) {
            return (
              <div
                key={coordKey}
                className={`min-h-[58px] rounded-xl ${teamStyle.bg} ${teamStyle.text} p-1 flex flex-col items-center justify-center shadow-sm relative`}
                aria-label={`Petak ${tile.coordLabel} milik Tim ${tile.owner}, ${tile.points} poin`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-display font-bold flex items-center justify-center ${teamStyle.circleBg}`}
                >
                  {tile.owner}
                </span>
                <span className="mt-0.5 font-mono text-[10px] font-bold tabular-nums opacity-95">
                  {tile.points}
                </span>
              </div>
            );
          }

          if (tile.lockedByTeam && !isAvailable) {
            return (
              <div
                key={coordKey}
                className="min-h-[58px] rounded-xl bg-white/8 border-2 border-dashed border-amber-400/70 p-1 flex flex-col items-center justify-center text-amber-200"
                aria-label={`Petak ${tile.coordLabel} sedang dipilih Tim ${tile.lockedByTeam}`}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[9px] font-bold mt-0.5">Tim {tile.lockedByTeam}</span>
              </div>
            );
          }

          if (tile.isLumbung) {
            return (
              <button
                key={coordKey}
                type="button"
                disabled={disabled || !isAvailable}
                onClick={() => onSelectTile(tile)}
                className={`min-h-[58px] rounded-xl p-1 flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-amber-400 text-[#0F0F2E] ring-3 ring-white scale-[1.04]'
                    : isAvailable
                      ? 'bg-amber-400/90 text-[#0F0F2E] border-2 border-dashed border-white hover:bg-amber-300 active:scale-95 cursor-pointer'
                      : 'bg-amber-400/25 text-amber-200 border border-amber-400/50 cursor-not-allowed'
                }`}
                aria-label={`Lumbung ${tile.coordLabel}, ${tile.points} poin`}
              >
                <Wheat className="w-4 h-4 shrink-0" />
                <span className="text-[8px] font-bold leading-none mt-0.5">Lumbung</span>
                <span className="font-mono text-[10px] font-extrabold tabular-nums leading-tight">
                  {tile.points}
                </span>
              </button>
            );
          }

          if (isAvailable) {
            return (
              <button
                key={coordKey}
                type="button"
                disabled={disabled}
                onClick={() => onSelectTile(tile)}
                className={`min-h-[58px] rounded-xl p-1 flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-[#5EEAD4] text-[#0F0F2E] ring-3 ring-[#F97316] scale-[1.04] shadow-lg shadow-[#5EEAD4]/25'
                    : 'bg-[#5EEAD4]/12 text-[#5EEAD4] border-2 border-dashed border-[#5EEAD4]/75 hover:bg-[#5EEAD4]/20'
                }`}
                aria-label={`Petak tersedia ${tile.coordLabel}, ${tile.points} poin`}
              >
                <Sprout className="w-4 h-4 shrink-0" />
                <span className="font-mono text-[10px] font-bold tabular-nums mt-0.5">
                  {tile.points}
                </span>
              </button>
            );
          }

          return (
            <div
              key={coordKey}
              className="min-h-[58px] rounded-xl bg-white/5 border border-white/10 p-1 flex flex-col items-center justify-center text-slate-400"
              aria-label={`Petak ${tile.coordLabel}, ${tile.points} poin`}
            >
              <span className="text-[9px] text-slate-500 font-medium">{tile.coordLabel}</span>
              <span className="font-mono text-[10px] font-semibold tabular-nums text-slate-400">
                {tile.points}
              </span>
            </div>
          );
        })
      )}
    </div>
  );
};
