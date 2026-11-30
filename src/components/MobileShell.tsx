import React from 'react';

interface MobileShellProps {
  theme?: 'light' | 'dark' | 'blue';
  children: React.ReactNode;
  withBottomNav?: boolean;
}

export const MobileShell: React.FC<MobileShellProps> = ({
  theme = 'light',
  children,
  withBottomNav = false,
}) => {
  const outerBg =
    theme === 'blue'
      ? 'bg-[#2148C0]'
      : theme === 'dark'
        ? 'bg-[#08081B]'
        : 'bg-slate-100';

  const innerBg =
    theme === 'blue'
      ? 'bg-[#2F5FE8] text-white'
      : theme === 'dark'
        ? 'bg-[#0F0F2E] text-white'
        : 'bg-[#F8FAFC] text-slate-900';

  return (
    <div className={`min-h-dvh w-full ${outerBg} flex justify-center`}>
      <div
        className={`w-full max-w-[430px] min-h-dvh flex flex-col relative overflow-x-hidden shadow-2xl shadow-black/15 ${innerBg} ${
          withBottomNav ? 'pb-20' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
};
