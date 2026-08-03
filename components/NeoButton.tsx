import React from 'react';

interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'acid' | 'pink' | 'black' | 'white' | 'yellow' | 'cyan';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const NeoButton: React.FC<NeoButtonProps> = ({
  variant = 'acid',
  size = 'md',
  children,
  icon,
  className = '',
  ...props
}) => {
  const variantStyles = {
    acid: 'bg-acid-green text-deep-black hover:bg-[#b8e600]',
    pink: 'bg-bubblegum-pink text-deep-black hover:bg-[#ff99dd]',
    black: 'bg-deep-black text-white hover:bg-[#222222]',
    white: 'bg-white text-deep-black hover:bg-neutral-100',
    yellow: 'bg-neo-yellow text-deep-black hover:bg-[#ebd000]',
    cyan: 'bg-neo-cyan text-deep-black hover:bg-[#00cbe4]',
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm font-extrabold gap-1.5 shadow-neo-sm',
    md: 'px-6 py-3 text-base font-black gap-2 shadow-neo',
    lg: 'px-8 py-4 text-xl font-black gap-3 shadow-neo-lg',
  };

  return (
    <button
      className={`
        inline-flex items-center justify-center
        rounded-full neo-border
        transition-all duration-150 ease-out
        hover:-translate-x-0.5 hover:-translate-y-0.5
        active:translate-x-0.5 active:translate-y-0.5 active:shadow-neo-sm
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-neo-sm
        cursor-pointer select-none
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      {...props}
    >
      {children}
      {icon && <span className="inline-block transition-transform group-hover:scale-110">{icon}</span>}
    </button>
  );
};
