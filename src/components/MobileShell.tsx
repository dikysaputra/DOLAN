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
      ? 'bg-[#2247BE]'
      : theme === 'dark'
        ? 'bg-[#090A1F]'
        : 'bg-slate-100';

  const innerBg =
    theme === 'blue'
      ? 'bg-[#315FE5] text-white'
      : theme === 'dark'
        ? 'bg-[#10112F] text-white'
        : 'bg-[#F5F7FC] text-slate-900';

  return (
    <div className={`min-h-dvh w-full ${outerBg} flex justify-center sm:py-3`}>
      <div
        className={`w-full max-w-[430px] min-h-dvh sm:min-h-[calc(100dvh-1.5rem)] sm:rounded-[28px] sm:border sm:border-black/10 flex flex-col relative overflow-x-hidden shadow-xl shadow-slate-900/15 ${innerBg} ${
          withBottomNav ? 'pb-20' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
};
