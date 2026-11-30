import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, QrCode, ArrowRight } from 'lucide-react';
import { DolanLogo } from '../components/DolanLogo';
import { MobileShell } from '../components/MobileShell';
import { QRScannerModal } from '../components/QRScannerModal';
import { gameService } from '../services/gameService';

export const MasukArenaPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const student = gameService.getStudentProfile();

  const initialCode = gameService.normalizeRoomCode(searchParams.get('code') ?? '');
  const [roomCode, setRoomCode] = useState(initialCode);
  const [nickname, setNickname] = useState(student.nickname);
  const [error, setError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = gameService.normalizeRoomCode(e.target.value);
    setRoomCode(digits);
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedNick = nickname.trim();
    if (!cleanedNick) {
      setError('Masukkan nama panggilanmu terlebih dahulu.');
      return;
    }

    const result = gameService.validateRoomCode(roomCode);
    if (!result.valid || !result.room) {
      setError(result.error ?? 'Kode room tidak valid.');
      return;
    }

    gameService.updateNickname(cleanedNick);
    if (result.room.mode === 'rebut-sawah') {
      navigate(`/rebut-sawah/${result.room.code}`);
    } else {
      navigate(`/speed-clash/${result.room.code}`);
    }
  };

  const handleQRDetected = (detectedCode: string) => {
    const normalized = gameService.normalizeRoomCode(detectedCode);
    setRoomCode(normalized);
    setScannerOpen(false);
    setError(null);
  };

  return (
    <MobileShell theme="dark">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 flex flex-col px-5 pt-4 pb-8"
      >
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/beranda')}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-medium text-slate-300">Masuk Arena Kelas</span>
          <div className="w-11" />
        </header>

        {/* Brand & Instruction */}
        <div className="mt-6 flex flex-col items-center text-center">
          <DolanLogo size="md" />
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white">
            ASALink Arena
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-[280px]">
            Masukkan kode yang tampil di smartboard kelas.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4 flex-1 flex flex-col">
          <div className="rounded-3xl bg-[#16163F] border border-white/10 p-5 space-y-4 shadow-xl shadow-black/25">
            <div>
              <label htmlFor="room-code-input" className="block text-xs font-semibold text-slate-300 mb-2">
                Kode room (6 digit)
              </label>
              <input
                id="room-code-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="482 913"
                value={gameService.formatRoomCode(roomCode)}
                onChange={handleCodeChange}
                className="w-full min-h-[58px] rounded-2xl bg-[#0F0F2E] border border-white/15 focus:border-[#F97316] focus:outline-none px-4 text-center font-mono text-2xl font-bold tracking-[0.22em] text-[#FDBA74] placeholder:text-slate-600 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="nickname-input" className="block text-xs font-semibold text-slate-300 mb-2">
                Nama panggilan
              </label>
              <input
                id="nickname-input"
                type="text"
                maxLength={24}
                placeholder="Contoh: Rara"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#0F0F2E] border border-white/15 focus:border-[#2F5FE8] focus:outline-none px-4 text-sm font-medium text-white placeholder:text-slate-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="w-full min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-semibold text-[#5EEAD4] flex items-center justify-center gap-2 transition-colors"
            >
              <QrCode className="w-4 h-4" />
              Pindai QR di smartboard
            </button>
          </div>

          {/* Demo room quick buttons */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-slate-400 px-1">
              Room aktif kelas XI IPA 2 (ketuk untuk mengisi):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRoomCode('482913');
                  setError(null);
                }}
                className="min-h-[44px] rounded-2xl bg-white/8 hover:bg-white/14 border border-white/10 px-3 py-2 text-left transition-colors"
              >
                <span className="block font-mono text-xs font-bold text-[#FDBA74] tabular-nums">
                  482 913
                </span>
                <span className="block text-[11px] text-slate-300 truncate">
                  Speed Clash · Mat Bab 3
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoomCode('731504');
                  setError(null);
                }}
                className="min-h-[44px] rounded-2xl bg-white/8 hover:bg-white/14 border border-white/10 px-3 py-2 text-left transition-colors"
              >
                <span className="block font-mono text-xs font-bold text-[#5EEAD4] tabular-nums">
                  731 504
                </span>
                <span className="block text-[11px] text-slate-300 truncate">
                  Rebut Sawah · Mat Bab 2
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-auto pt-3">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-base shadow-lg shadow-[#F97316]/30 flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            >
              <span>Masuk arena</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </motion.div>

      <QRScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleQRDetected}
      />
    </MobileShell>
  );
};
