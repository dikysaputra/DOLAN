import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Trophy, User } from 'lucide-react';
import { audioManager } from '../services/audioManager';

const NAV_ITEMS = [
  { to: '/beranda', label: 'Beranda', icon: Home },
  { to: '/latihan', label: 'Latihan', icon: BookOpen },
  { to: '/peringkat', label: 'Peringkat', icon: Trophy },
  { to: '/profil', label: 'Profil', icon: User },
] as const;

export const BottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-6px_24px_rgba(15,23,42,0.05)] pb-safe sm:rounded-b-[28px]"
    >
      <div className="grid grid-cols-4 h-16 px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => audioManager.playSfx('select')}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-[#315FE5] font-semibold'
                  : 'text-slate-400 hover:text-slate-700 font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex items-center justify-center w-10 h-7 rounded-xl transition-colors ${
                    isActive ? 'bg-[#315FE5]/10' : ''
                  }`}
                >
                  <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2.4 : 2} />
                </div>
                <span className="text-[11px] leading-tight mt-0.5 tracking-tight">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
