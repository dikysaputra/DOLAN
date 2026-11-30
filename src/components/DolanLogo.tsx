import React from 'react';

interface DolanLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const DolanLogo: React.FC<DolanLogoProps> = ({ size = 'md', className = '' }) => {
  const dimensions = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-14 h-14 rounded-2xl',
    lg: 'w-24 h-24 rounded-3xl',
  }[size];

  return (
    <div
      className={`inline-flex items-center justify-center bg-white/15 backdrop-blur-sm shadow-lg shadow-black/15 p-1.5 ${dimensions} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
        <rect x="6" y="6" width="40" height="40" rx="11" fill="#A5B4FC" />
        <rect x="54" y="6" width="40" height="40" rx="11" fill="#FDBA74" />
        <rect x="6" y="54" width="40" height="40" rx="11" fill="#5EEAD4" />
        <rect x="54" y="54" width="40" height="40" rx="11" fill="#F9A8D4" />
        <circle cx="50" cy="50" r="19" fill="#0F0F2E" />
        <path
          d="M50 36L53.9 44.3L63 45.5L56.3 51.9L58 60.9L50 56.5L42 60.9L43.7 51.9L37 45.5L46.1 44.3L50 36Z"
          fill="#FACC15"
        />
      </svg>
    </div>
  );
};
