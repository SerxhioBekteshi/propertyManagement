import { ReactNode } from "react";

export interface OpportunityMetricTitleProps {
  label: string;
  value: ReactNode;
  sub?: string;
  color: string;
}

const OpportunityMetricTitle = ({
  label,
  value,
  sub,
  color,
}: OpportunityMetricTitleProps) => {
  return (
    <div
      className={`flex flex-col gap-1.5 rounded-2xl border border-black/5 p-4 ${color}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
        {label}
      </p>

      <p className="text-2xl font-semibold leading-none tracking-tight">
        {value}
      </p>

      {sub && (
        <p className="text-[10px] opacity-60 font-medium mt-0.5">{sub}</p>
      )}
    </div>
  );
};

export default OpportunityMetricTitle;
