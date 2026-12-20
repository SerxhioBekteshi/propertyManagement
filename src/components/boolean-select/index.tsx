/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";

const baseClass = "field";

const BooleanSelect = ({
  field,
  options,
  placeholder = "Select...",
  disabled,
}: {
  field: any;
  options: { value: any; label: string }[];
  placeholder?: string;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === field.value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 0);
    } else {
      setSearch("");
    }
  }, [open]);

  return (
    <div ref={ref} className="relative w-full">
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={`${baseClass} flex items-center justify-between gap-2 text-left ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        } ${selected && selected.value !== null ? "text-slate-900" : "text-slate-400"} ${
          open ? "border-brand-500 ring-4 ring-brand-500/15" : ""
        }`}
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>

        <svg
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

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
          <ul className="max-h-56 overflow-y-auto p-1">
            {options.filter((o) =>
              o.label.toLowerCase().includes(search.toLowerCase()),
            ).length === 0 ? (
              <li className="px-2.5 py-2 text-sm text-slate-400">No results</li>
            ) : (
              options
                .filter((o) =>
                  o.label.toLowerCase().includes(search.toLowerCase()),
                )
                .map((o, i) => (
                  <li
                    key={i}
                    onMouseDown={() => {
                      field.onChange(o.value);
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-2 text-sm hover:bg-slate-50 ${
                      o.value === field.value
                        ? "bg-brand-50 font-medium text-slate-900"
                        : "text-slate-700"
                    }`}
                  >
                    {o.label}
                  </li>
                ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BooleanSelect;
