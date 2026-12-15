import { Search, X } from 'lucide-react';
import type { RefObject } from 'react';

interface SearchFieldProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Filter files and folders...',
  className = '',
  inputRef,
}: SearchFieldProps) {
  const hasCustomHeight = /\bh-\d/.test(className);
  return (
    <div
      className={`relative ${hasCustomHeight ? '' : 'h-8'} flex items-center bg-[#0f141d] border border-white/10 rounded-lg focus-within:border-[#3b82f6] transition-settle transition-colors ${className}`}
    >
      <Search className="w-3.5 h-3.5 text-[#64748b] ml-2.5 shrink-0" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-full bg-transparent px-2 text-xs leading-none text-[#f1f5f9] placeholder:text-[#64748b] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear filter"
          className="h-6 w-6 mr-1 flex items-center justify-center rounded text-[#64748b] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
