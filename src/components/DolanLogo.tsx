import React from 'react';

interface DolanLogoProps {
  size?: 'sm' | 'md' | 'lg';
  tilted?: boolean;
  className?: string;
}

export const DolanLogo: React.FC<DolanLogoProps> = ({
  size = 'md',
  tilted = false,
  className = '',
}) => {
  const dimensions = {
    sm: 'w-9 h-9 rounded-xl p-1',
    md: 'w-14 h-14 rounded-2xl p-2',
    lg: 'w-24 h-24 rounded-3xl p-3',
  }[size];

  return (
    <div
      className={`inline-flex items-center justify-center bg-white shadow-lg shadow-black/15 ${dimensions} ${
        tilted ? '-rotate-6' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
        <rect x="4" y="4" width="42" height="42" rx="12" fill="#FFBC79" />
        <rect x="54" y="4" width="42" height="42" rx="12" fill="#315FE5" />
        <path
          d="M75 15L77.9 21.3L84.8 22.1L79.7 26.8L81.1 33.6L75 30.2L68.9 33.6L70.3 26.8L65.2 22.1L72.1 21.3L75 15Z"
          fill="#FFFFFF"
        />
        <rect x="4" y="54" width="42" height="42" rx="12" fill="#59E2CF" />
        <rect x="54" y="54" width="42" height="42" rx="12" fill="#A9B5F8" />
      </svg>
    </div>
  );
};
