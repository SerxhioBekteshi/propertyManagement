import { ReactNode } from "react";

export interface OpportunityCardProps {
  icon: ReactNode;
  title: string;
  accent?: string;
  children: ReactNode;
}

const OpportunityCard = ({ icon, title, children }: OpportunityCardProps) => {
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          {icon}
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-slate-900">
          {title}
        </h3>
      </div>

      <div className="px-5 py-3">{children}</div>
    </div>
  );
};

export default OpportunityCard;
