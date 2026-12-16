import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, KeyRound, School } from 'lucide-react';
import { DolanLogo } from '../components/DolanLogo';
import { MobileShell } from '../components/MobileShell';
import { ApiError, getAuthToken, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';

export const MasukPage: React.FC = () => {
  const navigate = useNavigate();
  const [kodeKelas, setKodeKelas] = useState('KLS-7Q2');
  const [nis, setNis] = useState('20261040');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAuthToken()) {
      navigate('/beranda', { replace: true });
      return;
    }
    void audioManager.playBgm('join');
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const kode = kodeKelas.trim().toUpperCase();
    const nisClean = nis.trim();
    if (!kode || !nisClean) {
      audioManager.playSfx('error');
      setError('Kode kelas dan NIS wajib diisi.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await mobileApi.masuk(kode, nisClean);
      audioManager.playSfx('join-room');
      navigate('/beranda', { replace: true });
    } catch (err) {
      audioManager.playSfx('error');
      setError(
        err instanceof ApiError ? err.message : 'Gagal masuk. Periksa koneksi ke server DOLAN.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileShell theme="dark">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 flex flex-col px-6 pt-8 pb-7"
      >
        <div className="flex flex-col items-center text-center">
          <DolanLogo size="md" />
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white">
            Masuk Siswa DOLAN
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-300 max-w-[270px] leading-snug">
            Masukkan kode kelas dan NIS yang didaftarkan gurumu untuk terhubung ke arena kelas.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4 flex-1 flex flex-col">
          <div>
            <label
              htmlFor="kode-kelas-input"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2"
            >
              <School className="w-3.5 h-3.5 text-[#59E2CF]" />
              <span>Kode Kelas</span>
            </label>
            <input
              id="kode-kelas-input"
              type="text"
              autoComplete="off"
              placeholder="Contoh: KLS-7Q2"
              value={kodeKelas}
              onChange={(e) => {
                setKodeKelas(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              className="w-full min-h-[52px] rounded-2xl bg-[#1D204F] border border-white/12 focus:border-[#59E2CF] focus:outline-none px-4 font-mono text-base font-bold tracking-wider text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="nis-input"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#FFBC79]" />
              <span>NIS Siswa</span>
            </label>
            <input
              id="nis-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Contoh: 20261040"
              value={nis}
              onChange={(e) => {
                setNis(e.target.value);
                if (error) setError(null);
              }}
              className="w-full min-h-[52px] rounded-2xl bg-[#1D204F] border border-white/12 focus:border-[#FF8218] focus:outline-none px-4 font-mono text-base font-bold tracking-wider text-white placeholder:text-slate-500"
            />
          </div>

          {/* Quick-fill akun seed */}
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-medium text-slate-400">
              Akun contoh dari database (ketuk untuk isi cepat):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('select');
                  setKodeKelas('KLS-7Q2');
                  setNis('20261040');
                  setError(null);
                }}
                className="rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 px-3 py-2 text-left transition-colors cursor-pointer"
              >
                <span className="block font-mono text-xs font-bold text-[#59E2CF]">
                  KLS-7Q2 · 20261040
                </span>
                <span className="block text-[11px] text-slate-300 truncate">
                  Rara · XI IPA 2
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('select');
                  setKodeKelas('KLS-4M8');
                  setNis('20261048');
                  setError(null);
                }}
                className="rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 px-3 py-2 text-left transition-colors cursor-pointer"
              >
                <span className="block font-mono text-xs font-bold text-[#FFBC79]">
                  KLS-4M8 · 20261048
                </span>
                <span className="block text-[11px] text-slate-300 truncate">
                  Indah · X IPA 1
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
              disabled={loading}
              className="w-full min-h-[52px] rounded-2xl bg-[#315FE5] hover:bg-[#244BC5] disabled:opacity-60 text-white font-display font-extrabold text-base shadow-lg shadow-[#315FE5]/30 flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
            >
              <span>{loading ? 'Menghubungkan…' : 'Masuk ke Kelas'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </form>
      </motion.div>
    </MobileShell>
  );
};
