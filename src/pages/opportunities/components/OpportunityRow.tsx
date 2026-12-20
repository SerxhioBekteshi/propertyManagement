import { ReactNode } from "react";

export interface OpportunityRowProps {
  label: string;
  children: ReactNode;
}

const OpportunityRow = ({ label, children }: OpportunityRowProps) => {
  const isEmpty =
    children == null || children === false || children === "";

  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-2.5 last:border-0">
      <span className="shrink-0 text-xs font-medium text-slate-500">
        {label}
      </span>

      <span className="text-right text-sm font-medium text-slate-900">
        {isEmpty ? <span className="text-slate-300">—</span> : children}
      </span>
    </div>
  );
};

export default OpportunityRow;
