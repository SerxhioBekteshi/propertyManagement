import * as React from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { IOption } from "../../types";

export function SingleSelect<T extends string | number>({
  options,
  value,
  onChange,
  placeholder = "-- Select option --",
  loading = false,
  disabled,
  error,
}: {
  options: IOption<T>[];
  value?: T | null;
  onChange: (val: T | null) => void;
  placeholder?: string;
  loading?: boolean;
  disabled?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error?: any;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const hasValue = value !== undefined && value !== null && value !== "";
  const selected = options.find((o) => String(o.value) === String(value));

  const filtered = options
    .filter((o) => o.value !== undefined && o.value !== null && o.value !== "")
    .filter((o) => o.label.toLowerCase().includes(search.toLowerCase()));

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
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => !(disabled || loading) && setOpen((o) => !o)}
        className={`field flex items-center justify-between gap-2 text-left
          ${loading ? "cursor-not-allowed opacity-60" : ""}
          ${!hasValue ? "text-slate-400" : "text-slate-900"}
          ${error ? "field-error" : ""}
          ${open ? "border-brand-500 ring-4 ring-brand-500/15" : ""}
        `}
      >
        <span className="truncate">
          {loading ? "Loading..." : (selected?.label ?? placeholder)}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {hasValue && !disabled && !loading && (
            <span
              role="button"
              aria-label="Clear selected value"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange(null);
              }}
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {open && (
        <div className="absolute z-[9999] mt-1.5 w-full animate-in fade-in-0 zoom-in-95 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float">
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
            <li
              onMouseDown={() => {
                onChange(null);
                setOpen(false);
              }}
              className="cursor-pointer rounded-lg px-2.5 py-2 text-sm italic text-slate-400 hover:bg-slate-50"
            >
              — {placeholder} —
            </li>
            {filtered.length === 0 ? (
              <li className="px-2.5 py-2 text-sm text-slate-400">No results</li>
            ) : (
              filtered.map((o, i) => (
                <li
                  key={i}
                  onMouseDown={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-slate-50 ${
                    String(o.value) === String(value)
                      ? "bg-brand-50 font-medium text-slate-900"
                      : "text-slate-700"
                  }`}
                >
                  <span>{o.label}</span>
                  {String(o.value) === String(value) && (
                    <Check className="h-3.5 w-3.5 text-brand-700" />
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
