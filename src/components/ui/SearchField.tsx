import { Search, X } from 'lucide-react';

interface SearchFieldProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Filter files and folders...',
  className = '',
}: SearchFieldProps) {
  return (
    <div
      className={`relative flex items-center bg-[#111620] border border-white/10 rounded-lg focus-within:border-[#3b82f6] transition-settle transition-colors ${className}`}
    >
      <Search className="w-3.5 h-3.5 text-[#64748b] ml-2.5 shrink-0" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-2 py-1.5 text-xs text-[#f1f5f9] placeholder:text-[#64748b] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear filter"
          className="p-1 mr-1 rounded text-[#64748b] hover:text-[#f1f5f9] hover:bg-white/[0.06] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
