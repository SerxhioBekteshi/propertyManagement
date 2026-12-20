"use client";

import { Search, X } from "lucide-react";

interface SearchButtonProps {
  onChange: (val: string) => void;
  value: string;
}

const SearchButton = ({ onChange, value }: SearchButtonProps) => {
  return (
    <div className="relative w-full md:max-w-sm">
      {/* Search Icon */}
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

      {/* Input */}
      <input
        type="text"
        placeholder="Search..."
        aria-label="Search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field h-10 pl-9 pr-9"
      />

      {/* Clear Button */}
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default SearchButton;
