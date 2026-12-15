import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3b82f6] hover:bg-[#2563eb] text-white border border-transparent shadow-sm',
  secondary:
    'bg-[#1d2430] hover:bg-[#252e3d] text-[#f1f5f9] border border-white/10',
  ghost:
    'bg-transparent hover:bg-white/[0.06] text-[#94a3b8] hover:text-[#f1f5f9] border border-transparent',
  danger:
    'bg-[#dc2626]/15 hover:bg-[#dc2626]/25 text-[#fca5a5] border border-[#dc2626]/30',
};

const SIZE_CLASSES: Record<'sm' | 'md', string> = {
  sm: 'h-8 px-3 text-xs font-medium leading-none',
  md: 'h-9 px-4 text-[13px] font-medium leading-none',
};

export function ActionButton({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg whitespace-nowrap shrink-0 [&_svg]:shrink-0 transition-settle transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
