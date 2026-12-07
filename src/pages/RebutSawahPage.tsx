import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Lightbulb,
  RotateCcw,
  Send,
  Sprout,
  Users,
  XCircle,
} from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { GridBoard } from '../components/GridBoard';
import { MobileShell } from '../components/MobileShell';
import { QuestionCard } from '../components/QuestionCard';
import { Timer } from '../components/Timer';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { GridTile, OptionKey, Question, TeamId, TeamInfo } from '../types';

type SawahPhase = 'captain-grid' | 'team-discussion' | 'harvest-result';
type RoleMode = 'captain' | 'member';

export const RebutSawahPage: React.FC = () => {
  const navigate = useNavigate();

  const initialState = useMemo(() => gameService.getRebutSawahState(), []);
  const questions: Question[] = useMemo(() => {
    const room = gameService.getRoomByCode('731504');
    return gameService.getQuestionsByIds(
      room?.questionIds ?? ['func-1', 'func-2', 'func-3', 'func-4', 'func-5']
    );
  }, []);

  const [grid, setGrid] = useState<GridTile[][]>(initialState.grid);
  const [teams, setTeams] = useState<TeamInfo[]>(initialState.teams);
  const [round, setRound] = useState<number>(initialState.round);
  const [role, setRole] = useState<RoleMode>('captain');
  const [phase, setPhase] = useState<SawahPhase>('captain-grid');
  const [selectedTile, setSelectedTile] = useState<GridTile | null>(null);

  // Team discussion state
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(38);
  const [myVote, setMyVote] = useState<OptionKey | null>(null);
  const [teamVotes, setTeamVotes] = useState<Record<OptionKey, number>>({
    A: 1,
    B: 3,
    C: 1,
    D: 0,
  });
  const [lastCaptureSuccess, setLastCaptureSuccess] = useState<boolean | null>(null);
  const [lastPointsAwarded, setLastPointsAwarded] = useState(0);

  const myTeamId: TeamId = 'A';
  const myTeam = teams.find((t) => t.id === myTeamId)!;
  const currentQuestion = questions[questionIndex % questions.length];

  const availableCoords = useMemo(
    () => gameService.getAdjacentAvailableCoords(grid, myTeamId),
    [grid]
  );

  // Persist changes
  useEffect(() => {
    gameService.saveRebutSawahState({ grid, teams, round });
  }, [grid, teams, round]);

  useEffect(() => {
    void audioManager.playBgm(phase === 'harvest-result' ? 'result' : 'arena');
  }, [phase]);

  // Simulate realistic team votes arriving during discussion
  useEffect(() => {
    if (phase !== 'team-discussion' || !currentQuestion) return;

    const correctKey = currentQuestion.correctKey;
    const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
    const otherKey = keys.find((k) => k !== correctKey) ?? 'A';

    setSecondsLeft(currentQuestion.durationSec || 38);
    setMyVote(null);
    setTeamVotes({
      A: correctKey === 'A' ? 2 : 1,
      B: correctKey === 'B' ? 2 : 1,
      C: correctKey === 'C' ? 2 : 0,
      D: correctKey === 'D' ? 2 : 0,
    });

    const t1 = window.setTimeout(() => {
      setTeamVotes((prev) => ({ ...prev, [correctKey]: prev[correctKey] + 1 }));
    }, 1100);

    const t2 = window.setTimeout(() => {
      setTeamVotes((prev) => ({ ...prev, [otherKey]: prev[otherKey] + 1 }));
    }, 2200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase, currentQuestion]);

  // Discussion countdown timer
  useEffect(() => {
    if (phase !== 'team-discussion') return;
    if (secondsLeft <= 0) {
      handleSubmitTeamAnswer(true);
      return;
    }
    if (secondsLeft <= 5 && secondsLeft >= 1) {
      audioManager.playSfx('countdown');
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [phase, secondsLeft]);

  const topVotedKey = useMemo<OptionKey>(() => {
    const entries = Object.entries(teamVotes) as Array<[OptionKey, number]>;
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }, [teamVotes]);

  const handleSelectTile = (tile: GridTile) => {
    const key = `${tile.row}-${tile.col}`;
    if (!availableCoords.has(key)) return;
    audioManager.playSfx('select');
    setSelectedTile(tile);
  };

  const handleConfirmTile = () => {
    if (!selectedTile) return;
    audioManager.playSfx('click');
    setPhase('team-discussion');
  };

  const handleVoteOption = (key: OptionKey) => {
    audioManager.playSfx('select');
    setTeamVotes((prev) => {
      const next = { ...prev };
      if (myVote) {
        next[myVote] = Math.max(0, next[myVote] - 1);
      }
      next[key] = next[key] + 1;
      return next;
    });
    setMyVote(key);
  };

  const handleSubmitTeamAnswer = (timedOut = false) => {
    if (!selectedTile || !currentQuestion) return;

    const chosenAnswer: OptionKey | null = timedOut
      ? myVote ?? topVotedKey
      : myVote ?? topVotedKey;
    const isCorrect = !timedOut && chosenAnswer === currentQuestion.correctKey;

    if (isCorrect) {
      audioManager.playSfx('correct');
      const nextGrid = grid.map((row) =>
        row.map((cell) =>
          cell.row === selectedTile.row && cell.col === selectedTile.col
            ? { ...cell, owner: myTeamId }
            : cell
        )
      );
      const nextTeams = teams.map((t) =>
        t.id === myTeamId ? { ...t, score: t.score + selectedTile.points } : t
      );
      setGrid(nextGrid);
      setTeams(nextTeams);
      setLastCaptureSuccess(true);
      setLastPointsAwarded(selectedTile.points);
    } else {
      audioManager.playSfx('wrong');
      setLastCaptureSuccess(false);
      setLastPointsAwarded(0);
    }

    setPhase('harvest-result');
  };

  const handleNextTurn = () => {
    // Let one rival team capture a random adjacent tile to simulate live classroom match
    const rivalIds: TeamId[] = ['B', 'C', 'D'];
    const rivalId = rivalIds[(round - 1) % rivalIds.length];
    const rivalAvail = Array.from(gameService.getAdjacentAvailableCoords(grid, rivalId));

    if (rivalAvail.length > 0) {
      const pick = rivalAvail[0];
      const [rStr, cStr] = pick.split('-');
      const rr = Number(rStr);
      const cc = Number(cStr);
      const pts = grid[rr][cc].points;

      setGrid((prev) =>
        prev.map((row) =>
          row.map((cell) =>
            cell.row === rr && cell.col === cc ? { ...cell, owner: rivalId } : cell
          )
        )
      );
      setTeams((prev) =>
        prev.map((t) => (t.id === rivalId ? { ...t, score: t.score + pts } : t))
      );
    }

    setSelectedTile(null);
    setRound((r) => r + 1);
    setQuestionIndex((i) => i + 1);
    setPhase('captain-grid');
  };

  const handleResetBoard = () => {
    const fresh = gameService.resetRebutSawahState();
    setGrid(fresh.grid);
    setTeams(fresh.teams);
    setRound(fresh.round);
    setSelectedTile(null);
    setPhase('captain-grid');
  };

  const sortedTeams = useMemo(() => {
    const countTiles = (id: TeamId) =>
      grid.flat().filter((cell) => cell.owner === id).length;
    return [...teams]
      .map((t) => ({ ...t, tiles: countTiles(t.id) }))
      .sort((a, b) => b.score - a.score);
  }, [teams, grid]);

  return (
    <MobileShell theme="dark">
      <div className="flex-1 flex flex-col px-4 pt-4 pb-6">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('/beranda')}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <h1 className="font-display font-bold text-sm text-white truncate">
              Rebut Sawah · Putaran {round}
            </h1>
            <p className="text-[11px] text-slate-300 truncate">Room 731 504 · Matematika Bab 2</p>
          </div>

          {/* Role Toggle for Demo */}
          <button
            type="button"
            onClick={() => setRole((r) => (r === 'captain' ? 'member' : 'captain'))}
            className={`min-h-[38px] px-2.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors shrink-0 ${
              role === 'captain'
                ? 'bg-[#F97316] text-white'
                : 'bg-white/10 text-slate-200 border border-white/15'
            }`}
            title="Ketuk untuk simulasi peran Kapten vs Anggota"
          >
            {role === 'captain' ? <Crown className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
            <span>{role === 'captain' ? 'Kapten' : 'Anggota'}</span>
          </button>
        </header>

        <AnimatePresence mode="wait">
          {/* PHASE A: CAPTAIN GRID SELECTION */}
          {phase === 'captain-grid' && (
            <motion.div
              key="captain-grid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              {/* Team Banner */}
              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#2F5FE8] text-white font-display font-bold text-sm flex items-center justify-center">
                      A
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-sm text-white">
                        Giliran menanam – {myTeam.name}
                      </h2>
                      <p className="text-[11px] text-[#5EEAD4] font-semibold">
                        Skor tim: {myTeam.score} poin
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#F97316]/20 border border-[#F97316]/40 text-[#FDBA74] px-2.5 py-1 text-[11px] font-bold">
                    <Crown className="w-3 h-3" />
                    {role === 'captain' ? 'Kapten' : 'Anggota'}
                  </span>
                </div>

                <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                  Pilih satu petak bertanda tunas yang bersebelahan dengan sawah timmu.
                </p>
              </div>

              {/* 5x5 Territory Grid */}
              <GridBoard
                grid={grid}
                availableCoords={availableCoords}
                selectedCoord={selectedTile ? `${selectedTile.row}-${selectedTile.col}` : null}
                onSelectTile={handleSelectTile}
              />

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#2F5FE8]" /> A Komering
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#F97316]" /> B Ogan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-teal-500" /> C Musi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-pink-500" /> D Lematang
                </span>
                <span className="inline-flex items-center gap-1 text-[#5EEAD4]">
                  <Sprout className="w-3.5 h-3.5" /> Tunas
                </span>
              </div>

              {/* Action CTA */}
              <div className="mt-auto pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetBoard}
                  className="min-w-[48px] min-h-[50px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-slate-200"
                  aria-label="Reset papan sawah"
                  title="Reset papan"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!selectedTile || availableCoords.size === 0}
                  onClick={handleConfirmTile}
                  className={`flex-1 min-h-[50px] rounded-2xl font-display font-bold text-sm transition-all ${
                    selectedTile
                      ? 'bg-[#F97316] hover:bg-[#EA580C] text-white shadow-lg shadow-[#F97316]/30 active:scale-[0.98]'
                      : 'bg-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {availableCoords.size === 0
                    ? 'Semua petak penuh'
                    : selectedTile
                      ? `Tanam di Petak ${selectedTile.coordLabel} · ${selectedTile.points} poin`
                      : 'Pilih petak dulu'}
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE B: TEAM DISCUSSION */}
          {phase === 'team-discussion' && currentQuestion && selectedTile && (
            <motion.div
              key="team-discussion"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              {/* Subheader */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#16163F] border border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-white truncate">
                    {myTeam.name} · petak {selectedTile.coordLabel} · {selectedTile.points} poin
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Diskusi tim ({myTeam.memberCount} anggota aktif)
                  </p>
                </div>
                <Timer secondsLeft={secondsLeft} totalSeconds={38} compact />
              </div>

              <QuestionCard
                questionText={currentQuestion.text}
                subject={currentQuestion.subject}
                bloom={currentQuestion.bloom}
                showTimer={false}
                variant="dark"
              />

              {/* Options with live vote counts */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => (
                  <AnswerButton
                    key={opt.key}
                    optionKey={opt.key}
                    text={opt.text}
                    layout="row"
                    selected={myVote === opt.key}
                    voteCount={teamVotes[opt.key]}
                    isTopSuggestion={topVotedKey === opt.key}
                    onClick={() => handleVoteOption(opt.key)}
                  />
                ))}
              </div>

              <p className="text-[11px] text-slate-300 text-center leading-relaxed px-2">
                Kapten mengirim jawaban akhir tim. Jawaban dengan suara terbanyak ditandai saran.
              </p>

              <div className="mt-auto pt-1">
                {role === 'captain' ? (
                  <button
                    type="button"
                    onClick={() => handleSubmitTeamAnswer(false)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm shadow-lg shadow-[#F97316]/30 flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                  >
                    <Send className="w-4 h-4" />
                    Kirim jawaban tim (kapten)
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="w-full min-h-[48px] rounded-2xl bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-center px-4 text-center">
                      {myVote
                        ? `Suaramu tercatat pada opsi ${myVote}. Menunggu kapten mengirim jawaban akhir.`
                        : 'Ketuk salah satu opsi untuk memberi suara ke timmu.'}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* PHASE C: HARVEST RESULT & TEAM STANDINGS */}
          {phase === 'harvest-result' && currentQuestion && selectedTile && (
            <motion.div
              key="harvest-result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              {lastCaptureSuccess ? (
                <div className="rounded-3xl bg-[#5EEAD4] text-[#0F0F2E] p-5 shadow-lg shadow-[#5EEAD4]/20">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-7 h-7 shrink-0" />
                    <h2 className="font-display text-xl font-extrabold">
                      Panen Berhasil!
                    </h2>
                  </div>
                  <p className="mt-1.5 text-sm font-bold">
                    Petak {selectedTile.coordLabel} resmi menjadi sawah {myTeam.name} (+
                    {lastPointsAwarded} poin).
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl bg-[#F9A8D4] text-[#0F0F2E] p-5 shadow-lg shadow-[#F9A8D4]/20">
                  <div className="flex items-center gap-2.5">
                    <XCircle className="w-7 h-7 text-rose-800 shrink-0" />
                    <h2 className="font-display text-xl font-extrabold">
                      Petak Belum Berhasil Direbut
                    </h2>
                  </div>
                  <p className="mt-1.5 text-sm font-bold">
                    Jawaban benar: {currentQuestion.correctKey}.{' '}
                    {
                      currentQuestion.options.find((o) => o.key === currentQuestion.correctKey)
                        ?.text
                    }
                  </p>
                </div>
              )}

              {/* Pembahasan */}
              <div className="rounded-2xl bg-[#16163F] border border-white/10 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#A5B4FC] mb-1.5">
                  <Lightbulb className="w-4 h-4" />
                  <span>Pembahasan</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {/* Papan Hasil Panen Sementara (4 Tim) */}
              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">
                  Papan Hasil Panen Sementara
                </h3>
                <div className="space-y-2">
                  {sortedTeams.map((team, idx) => (
                    <div
                      key={team.id}
                      className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between ${
                        team.id === myTeamId
                          ? 'bg-[#2F5FE8]/30 border border-[#A5B4FC]/40'
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-bold text-slate-400 w-4">
                          #{idx + 1}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-xl ${team.bgClass} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {team.shortLabel}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {team.name} {team.id === myTeamId ? '(Timmu)' : ''}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {team.tiles} petak sawah
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#FDBA74] tabular-nums">
                        {team.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={handleNextTurn}
                  className="w-full min-h-[50px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm shadow-lg shadow-[#F97316]/25 transition-transform active:scale-[0.98]"
                >
                  Lanjut giliran berikutnya
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileShell>
  );
};
