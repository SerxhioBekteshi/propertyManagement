import { ReactNode } from "react";
import { AVAILABILITY_STYLES, TYPE_COLORS } from "../../../utils/styles";
import { CheckCircle2, XCircle } from "lucide-react";
import { FURNISHED_ICONS, ORIENTATION_ICONS } from "../helpers";
import CountryFlag from "../../../components/flags/CountryFlag";

export interface PropertyDetailsItemProps {
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any;
  isBoolean?: boolean;
  isYesNo?: boolean;
  capitalize?: boolean;
  highlight?: boolean;
  // "stacked" puts the label above the value — easier to scan in a multi-column grid
  layout?: "row" | "stacked";
}

const PropertyDetailsItem = ({
  label,
  value,
  isBoolean,
  isYesNo,
  capitalize,
  highlight,
  layout = "row",
}: PropertyDetailsItemProps) => {
  const isEmpty = value == null || value === "";

  const shell = (content: ReactNode, extraClass = "") =>
    layout === "stacked" ? (
      <div className="min-w-0 py-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <div
          className={`mt-1 text-sm font-medium text-slate-900 ${extraClass}`}
        >
          {content}
        </div>
      </div>
    ) : (
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-2 last:border-0">
        <span className="shrink-0 text-xs font-medium text-slate-500">
          {label}
        </span>
        <span
          className={`text-right text-sm font-medium text-slate-900 ${extraClass}`}
        >
          {content}
        </span>
      </div>
    );

  if (isEmpty) return shell(<span className="text-slate-300">—</span>);

  let displayValue: ReactNode = value;
  const lowerValue = String(value).toLowerCase();

  if (label.toLowerCase() === "country") {
    displayValue = (
      <span className="flex items-center gap-2">
        <span>
          <CountryFlag code={lowerValue} />
        </span>
        <span className="capitalize">{value}</span>
      </span>
    );
  } else if (label.toLowerCase() === "furnished") {
    displayValue = (
      <span className="flex items-center gap-2">
        <span>{FURNISHED_ICONS[lowerValue] || "🏠"}</span>
        <span className="capitalize">{String(value).replace(/_/g, " ")}</span>
      </span>
    );
  } else if (label.toLowerCase().includes("orientation")) {
    displayValue = (
      <span className="flex items-center gap-2">
        <span className="font-bold text-brand-600">
          {ORIENTATION_ICONS[lowerValue] || "🧭"}
        </span>
        <span className="capitalize">{String(value).replace(/_/g, " ")}</span>
      </span>
    );
  } else if (label.toLowerCase().includes("type")) {
    const colorClass =
      TYPE_COLORS[value] || "bg-slate-50 text-slate-600 border-slate-100";

    displayValue = (
      <span
        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${colorClass}`}
      >
        {String(value).replace(/_/g, " ")}
      </span>
    );
  } else if (label.toLowerCase() === "availability") {
    displayValue = (
      <span
        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
          AVAILABILITY_STYLES[value] || "bg-slate-50 border-slate-200"
        }`}
      >
        {String(value).replace(/_/g, " ")}
      </span>
    );
  } else if (isBoolean) {
    displayValue = value ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
    ) : (
      <XCircle className="w-4 h-4 text-slate-300" />
    );
  } else if (isYesNo) {
    displayValue =
      value === true ? (
        <span className="text-emerald-600 font-bold text-xs">Yes</span>
      ) : value === false ? (
        <span className="text-slate-400 text-xs">No</span>
      ) : (
        <span className="text-slate-300">—</span>
      );
  }

  return shell(
    displayValue,
    `${capitalize ? "capitalize" : ""} ${highlight ? "!text-brand-700" : ""}`,
  );
};

export default PropertyDetailsItem;
