"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { IOption } from "../../types";

type MultiSelectProps = {
  options: IOption<string>[];
  value?: string[];
  onChange: (val: string[]) => void;
  placeholder?: string;
};

export function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder = "Select...",
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const toggle = (val: string) => {
    if (value.includes(val)) {
      onChange(value.filter((v) => v !== val));
    } else {
      onChange([...value, val]);
    }
  };

  const remove = (val: string) => {
    onChange(value.filter((v) => v !== val));
  };

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  React.useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 0);
    } else {
      setSearch("");
    }
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <div
        onClick={() => setOpen((o) => !o)}
        className={`field flex min-h-[40px] cursor-pointer flex-wrap items-center gap-1.5 py-1.5 ${
          open ? "border-brand-500 ring-4 ring-brand-500/15" : ""
        }`}
      >
        {value.length === 0 && (
          <span className="text-sm text-slate-400">{placeholder}</span>
        )}

        {value.map((v) => {
          const opt = options.find((o) => o.value === v);
          return (
            <span
              key={v}
              className="flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-xs font-medium text-slate-800"
            >
              {opt?.label}
              <button
                type="button"
                aria-label="Remove"
                onClick={(e) => {
                  e.stopPropagation();
                  remove(v);
                }}
                className="text-slate-400 hover:text-red-500"
              >
                ×
              </button>
            </span>
          );
        })}
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full animate-in fade-in-0 zoom-in-95 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float">
          <div className="border-b border-slate-100 p-2">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto p-1">
            {options
              .filter((o) => o.value)
              .filter((o) =>
                o.label.toLowerCase().includes(search.toLowerCase()),
              )
              .map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => toggle(opt.value)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm hover:bg-slate-50 ${
                    value.includes(opt.value)
                      ? "bg-brand-50 font-medium text-slate-900"
                      : "text-slate-700"
                  }`}
                >
                  <span>{opt.label}</span>
                  {value.includes(opt.value) && (
                    <span className="text-xs font-bold text-brand-700">✓</span>
                  )}
                </div>
              ))}
            {options.filter((o) =>
              o.label.toLowerCase().includes(search.toLowerCase()),
            ).length === 0 && (
              <div className="px-2.5 py-2 text-sm text-slate-400">
                No results
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
