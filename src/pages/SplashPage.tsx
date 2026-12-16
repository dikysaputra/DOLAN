import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { DolanLogo } from '../components/DolanLogo';
import { MobileShell } from '../components/MobileShell';
import { getAuthToken } from '../services/api';
import { audioManager } from '../services/audioManager';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(14);
  const targetRoute = getAuthToken() ? '/beranda' : '/masuk';

  useEffect(() => {
    void audioManager.playBgm('splash');
    const start = Date.now();
    const duration = 2200;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(14 + (elapsed / duration) * 86));
      setProgress(pct);
    }, 45);

    const timer = window.setTimeout(() => {
      navigate(targetRoute, { replace: true });
    }, duration);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [navigate, targetRoute]);

  const handleEnter = () => {
    audioManager.playSfx('click');
    navigate(targetRoute, { replace: true });
  };

  return (
    <MobileShell theme="blue">
      {/* Subtle decorative rounded square shapes in corners */}
      <div
        className="pointer-events-none absolute -top-3 right-6 w-16 h-16 rounded-2xl bg-white/8 rotate-12"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-10 -right-3 w-12 h-12 rounded-xl bg-white/8 -rotate-12"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-12 -left-4 w-18 h-18 rounded-2xl bg-white/8 rotate-15"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-3 left-10 w-12 h-12 rounded-xl bg-white/8 -rotate-12"
        aria-hidden="true"
      />

      <div className="flex-1 flex flex-col justify-between px-7 py-10 text-center relative z-10">
        <div className="h-8" />

        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <DolanLogo size="lg" tilted />

          <h1 className="mt-7 font-display text-[40px] font-extrabold tracking-[0.08em] text-white leading-none">
            DOLAN
          </h1>
          <p className="mt-2.5 text-sm font-medium text-blue-100 max-w-[230px] leading-snug">
            Digital Olah Logika
            <br />
            Ajar Nusantara
          </p>

          <button
            type="button"
            onClick={handleEnter}
            className="mt-4 inline-flex items-center px-5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 border border-white/25 text-xs font-semibold text-white tracking-wide transition-colors cursor-pointer"
          >
            Main sambil mikir
          </button>
        </motion.div>

        <footer className="flex flex-col items-center space-y-3">
          <div className="w-28 h-1 rounded-full bg-white/25 overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-white transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="w-11 h-11 rounded-xl border border-white/25 bg-white/8 flex flex-col items-center justify-center leading-none">
            <span className="text-[8px] font-medium text-blue-100">Logo</span>
            <span className="text-[9px] font-extrabold text-white mt-0.5">UNUHA</span>
          </div>

          <div className="space-y-0.5">
            <p className="text-[11px] text-blue-100/90 font-medium">Dikembangkan oleh</p>
            <p className="text-[11.5px] leading-relaxed text-white font-bold">
              Pendidikan Teknologi Informasi
              <br />
              Universitas Nurul Huda
            </p>
          </div>
        </footer>
      </div>
    </MobileShell>
  );
};
