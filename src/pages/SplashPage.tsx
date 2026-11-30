import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { DolanLogo } from '../components/DolanLogo';
import { MobileShell } from '../components/MobileShell';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = Date.now();
    const duration = 2000;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(12 + (elapsed / duration) * 88));
      setProgress(pct);
    }, 45);

    const timer = window.setTimeout(() => {
      navigate('/beranda', { replace: true });
    }, duration);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [navigate]);

  return (
    <MobileShell theme="blue">
      <div className="flex-1 flex flex-col justify-between px-7 py-10 text-center">
        <div className="h-6" />

        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <DolanLogo size="lg" />

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white">
            DOLAN
          </h1>
          <p className="mt-1.5 text-sm font-medium text-blue-100 max-w-[260px] leading-snug">
            Digital Olah Logika Ajar Nusantara
          </p>

          <div className="mt-4 inline-flex items-center px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white tracking-wide">
            Main sambil mikir
          </div>

          <div className="mt-10 w-52">
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5EEAD4] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-medium text-blue-100/90 tabular-nums">
              Menyiapkan arena belajar... {progress}%
            </p>
          </div>
        </motion.div>

        <footer className="space-y-2">
          <p className="text-[11px] leading-relaxed text-blue-100/90 font-medium">
            Dikembangkan oleh Pendidikan Teknologi Informasi
            <br />
            <span className="font-semibold text-white">Universitas Nurul Huda</span>
          </p>
          <button
            type="button"
            onClick={() => navigate('/beranda', { replace: true })}
            className="min-h-[44px] px-4 text-xs font-semibold text-white/80 hover:text-white underline underline-offset-4"
          >
            Lewati
          </button>
        </footer>
      </div>
    </MobileShell>
  );
};
