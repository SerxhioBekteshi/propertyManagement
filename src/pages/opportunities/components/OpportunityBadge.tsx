import { fmt } from "../helpers";

export interface BadgeProps {
  value?: string | null;
  map: Record<string, string>;
  fallback?: string;
  size?: "sm" | "md";
}

const Badge = ({
  value,
  map,
  fallback = "bg-slate-100 text-slate-600 border-slate-200",
  size = "sm",
}: BadgeProps) => {
  if (!value) return <span className="text-slate-300 text-sm">—</span>;

  const cls = map[value] ?? fallback;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold capitalize ${
        size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      } ${cls}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />
      {fmt(value)}
    </span>
  );
};

export default Badge;
