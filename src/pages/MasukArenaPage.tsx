import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, QrCode } from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { QRScannerModal } from '../components/QRScannerModal';
import { audioManager } from '../services/audioManager';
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

  useEffect(() => {
    void audioManager.playBgm('join');
  }, []);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = gameService.normalizeRoomCode(e.target.value);
    setRoomCode(digits);
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedNick = nickname.trim();
    if (!cleanedNick) {
      audioManager.playSfx('error');
      setError('Masukkan nama panggilanmu terlebih dahulu.');
      return;
    }

    const result = gameService.validateRoomCode(roomCode);
    if (!result.valid || !result.room) {
      audioManager.playSfx('error');
      setError(result.error ?? 'Kode room tidak valid.');
      return;
    }

    audioManager.playSfx('join-room');
    gameService.updateNickname(cleanedNick);
    if (result.room.mode === 'rebut-sawah') {
      navigate(`/rebut-sawah/${result.room.code}`);
    } else {
      navigate(`/speed-clash/${result.room.code}`);
    }
  };

  const handleQRDetected = (detectedCode: string) => {
    audioManager.playSfx('select');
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
        className="flex-1 flex flex-col px-6 pt-4 pb-7"
      >
        {/* Subtle Back Button */}
        <header className="flex items-center">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('click');
              navigate('/beranda');
            }}
            className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </header>

        {/* Brand & Title */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#315FE5] flex items-center justify-center shadow-lg shadow-[#315FE5]/30">
            <span className="font-display text-2xl font-extrabold text-white">A</span>
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white">
            ASALink Arena
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-400 max-w-[260px] leading-snug">
            Masukkan kode yang tampil di smartboard kelas.
          </p>
        </div>

        {/* Minimalist Dark Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4 flex-1 flex flex-col">
          <div>
            <label
              htmlFor="room-code-input"
              className="block text-xs font-semibold text-slate-300 mb-2"
            >
              Kode room
            </label>
            <input
              id="room-code-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="482 913"
              value={gameService.formatRoomCode(roomCode)}
              onChange={handleCodeChange}
              className="w-full min-h-[68px] rounded-2xl bg-[#1D204F] border border-white/10 focus:border-[#FF8218] focus:outline-none px-4 text-center font-mono text-[28px] font-extrabold tracking-[0.24em] text-[#FFBC79] placeholder:text-[#FFBC79]/30 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="nickname-input"
              className="block text-xs font-semibold text-slate-300 mb-2"
            >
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
              className="w-full min-h-[50px] rounded-xl bg-[#1D204F] border border-white/10 focus:border-[#315FE5] focus:outline-none px-4 text-sm font-medium text-white placeholder:text-slate-500"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('click');
              setScannerOpen(true);
            }}
            className="w-full min-h-[48px] rounded-xl bg-white/4 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-slate-300" />
            <span>Pindai QR di smartboard</span>
          </button>

          {/* Demo room quick-fill */}
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-medium text-slate-400">
              Room aktif kelas (ketuk untuk mengisi):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('select');
                  setRoomCode('482913');
                  setError(null);
                }}
                className="min-h-[44px] rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 px-3 py-2 text-left transition-colors cursor-pointer"
              >
                <span className="block font-mono text-xs font-bold text-[#FFBC79] tabular-nums">
                  482 913
                </span>
                <span className="block text-[11px] text-slate-300 truncate">
                  Speed Clash · Mat Bab 3
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('select');
                  setRoomCode('731504');
                  setError(null);
                }}
                className="min-h-[44px] rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 px-3 py-2 text-left transition-colors cursor-pointer"
              >
                <span className="block font-mono text-xs font-bold text-[#59E2CF] tabular-nums">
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
              className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-auto pt-3">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#FF8218] hover:bg-[#EA7310] text-[#10112F] font-display font-extrabold text-base shadow-lg shadow-[#FF8218]/25 flex items-center justify-center transition-transform active:scale-[0.98] cursor-pointer"
            >
              Masuk arena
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
