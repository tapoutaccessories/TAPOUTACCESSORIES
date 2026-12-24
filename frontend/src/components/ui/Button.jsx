import React from 'react';
import { Link } from 'react-router-dom';

const VARIANTS = {
  chrome:
    'bg-chrome text-ink font-semibold border border-bone/60 hover:bg-chrome-bright hover:shadow-silver-glow-strong active:scale-[0.99]',
  outline:
    'bg-transparent text-bone border border-steel/50 hover:border-bone hover:bg-bone/10 hover:shadow-silver-glow active:scale-[0.99]',
  dark: 'bg-charcoal-light text-bone border border-steel/25 hover:border-steel/70 hover:shadow-silver-glow',
  accent:
    'bg-accent text-bone border border-accent hover:bg-accent/90 hover:shadow-accent-glow',
  danger:
    'bg-[#9B0000] text-bone border border-red-400/60 hover:bg-red-800 active:scale-[0.99]',
  ghost:
    'bg-transparent text-steel hover:text-bone hover:bg-white/5 border border-transparent',
};

const SIZES = {
  sm: 'min-h-[44px] px-4 py-2.5 text-[11px]',
  md: 'min-h-[44px] px-6 py-3 text-xs',
  lg: 'min-h-[48px] px-8 py-4 text-xs sm:text-sm',
};

export default function Button({
  children,
  variant = 'chrome',
  size = 'md',
  to,
  href,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-none uppercase tracking-widest transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-45 disabled:pointer-events-none select-none ${VARIANTS[variant] || VARIANTS.chrome} ${SIZES[size] || SIZES.md} ${className}`;

  if (to && !disabled) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
}
