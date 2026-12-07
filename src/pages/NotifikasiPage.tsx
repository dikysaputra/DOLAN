import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { NotificationItem } from '../types';

export const NotifikasiPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>(() => gameService.getNotifications());

  useEffect(() => {
    void audioManager.playBgm('home');
  }, []);

  const handleMarkAll = () => {
    audioManager.playSfx('select');
    setItems(gameService.markAllNotificationsRead());
  };

  const handleOpenItem = (item: NotificationItem) => {
    audioManager.playSfx('click');
    const updated = gameService.markNotificationRead(item.id);
    setItems(updated);
    if (item.targetPath) {
      navigate(item.targetPath);
    }
  };

  return (
    <MobileShell theme="light">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex-1 flex flex-col px-4 pt-4 pb-8 space-y-4"
      >
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('click');
              navigate('/beranda');
            }}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-700"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="font-display font-bold text-base text-slate-900">Notifikasi</h1>

          <button
            type="button"
            onClick={handleMarkAll}
            className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#2F5FE8] hover:bg-blue-50 inline-flex items-center gap-1"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Tandai dibaca</span>
          </button>
        </header>

        <div className="space-y-2.5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpenItem(item)}
              className={`w-full text-left rounded-2xl p-4 border transition-colors flex items-start justify-between gap-3 ${
                item.read
                  ? 'bg-white border-slate-200/80'
                  : 'bg-blue-50/70 border-[#2F5FE8]/25'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    item.read
                      ? 'bg-slate-100 text-slate-500'
                      : 'bg-[#2F5FE8] text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-sm text-slate-900 truncate">
                      {item.title}
                    </h2>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    {item.message}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                    {item.timeAgo}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </button>
          ))}
        </div>
      </motion.div>
    </MobileShell>
  );
};
