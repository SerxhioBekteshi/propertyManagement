import { ReactNode } from "react";

export interface PropertyDetailsStatProps {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
}

const PropertyDetailsStat = ({
  icon,
  label,
  value,
}: PropertyDetailsStatProps) => {
  return (
    <div className="flex min-w-[150px] flex-1 flex-col gap-2 bg-card px-5 py-4">
      <span className="text-brand-700 [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      <div>
        <p className="text-xl font-semibold leading-tight tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
      </div>
    </div>
  );
};

export default PropertyDetailsStat;
