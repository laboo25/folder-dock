import { Search, X } from 'lucide-react';
import type { RefObject } from 'react';

interface SearchFieldProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  shortcutHint?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Filter files and folders...',
  className = '',
  inputRef,
  shortcutHint,
}: SearchFieldProps) {
  const hasCustomHeight = /\bh-\d/.test(className);
  return (
    <div
      className={`relative ${hasCustomHeight ? '' : 'h-8'} flex items-center bg-[#0c1018] border border-white/10 rounded-lg focus-within:border-[#3b82f6] focus-within:ring-1 focus-within:ring-[#3b82f6]/35 transition-settle transition-colors ${className}`}
    >
      <Search className="w-3.5 h-3.5 text-[#6c7d96] ml-2.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-full bg-transparent px-2 text-xs leading-none text-[#f1f5f9] placeholder:text-[#6c7d96] focus:outline-none"
      />
      {!value && shortcutHint && (
        <span className="hidden sm:inline font-mono-tabular text-[10px] text-[#5c6d85] pr-2.5 shrink-0 select-none pointer-events-none">
          {shortcutHint}
        </span>
      )}
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear filter"
          className="h-6 w-6 mr-1 flex items-center justify-center rounded-md text-[#6c7d96] hover:text-[#f1f5f9] hover:bg-white/[0.08] cursor-pointer shrink-0 transition-colors"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
