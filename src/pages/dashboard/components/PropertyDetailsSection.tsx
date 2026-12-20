import { ReactNode } from "react";

export interface PropertyDetailsSectionProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

const PropertyDetailsSection = ({
  title,
  icon,
  children,
}: PropertyDetailsSectionProps) => {
  return (
    <div className="surface p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 [&_svg]:!h-4 [&_svg]:!w-4 [&_svg]:!text-brand-700">
            {icon}
          </span>
        )}
        <h2 className="text-sm font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
      </div>

      {children}
    </div>
  );
};

export default PropertyDetailsSection;
