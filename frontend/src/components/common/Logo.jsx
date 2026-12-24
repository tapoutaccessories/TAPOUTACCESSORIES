import React from 'react';
import { Link } from 'react-router-dom';

const SIZE_CLASSES = {
  sm: 'text-sm sm:text-lg tracking-[0.08em] sm:tracking-[0.14em]',
  md: 'text-[13px] sm:text-xl md:text-2xl tracking-[0.06em] sm:tracking-[0.16em]',
  lg: 'text-lg sm:text-3xl tracking-[0.12em] sm:tracking-[0.16em]',
};

export default function Logo({
  className = '',
  showMonogram = true,
  size = 'md',
  idSuffix = 'header',
  to = '/',
}) {
  const gradientId = `tapoutChrome-${idSuffix}`;

  const content = (
    <>
      {showMonogram && (
        <span className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center border border-steel/50 bg-charcoal transition-all duration-300 group-hover:border-bone group-hover:shadow-silver-glow">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 sm:h-6 sm:w-6"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="36"
                y2="36"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#8A8A8A" />
                <stop offset="50%" stopColor="#F5F5F5" />
                <stop offset="100%" stopColor="#8A8A8A" />
              </linearGradient>
            </defs>
            <path
              d="M6 7H30L27.5 12H20.75V29L18 31L15.25 29V12H8.5L6 7Z"
              fill={`url(#${gradientId})`}
            />
            <path
              d="M11 15.5H13.5V24.5L11 22.5V15.5ZM22.5 15.5H25V22.5L22.5 24.5V15.5Z"
              fill="#C0C0C0"
              fillOpacity="0.55"
            />
          </svg>
        </span>
      )}
      <span
        className={`truncate font-heading uppercase text-bone transition-colors duration-200 group-hover:text-white ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
      >
        TAP OUT <span className="text-steel">ACCESSORIES</span>
      </span>
    </>
  );

  if (!to) {
    return (
      <div className={`inline-flex min-h-[44px] items-center gap-1.5 sm:gap-3 group ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      to={to}
      className={`inline-flex min-h-[44px] items-center gap-1.5 sm:gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
      aria-label="TAP OUT ACCESSORIES Home"
    >
      {content}
    </Link>
  );
}
