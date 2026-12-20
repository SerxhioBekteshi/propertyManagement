const Section = ({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={className}>
      <h3 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        <span className="h-3.5 w-0.5 rounded-full bg-brand-500" />
        {title}
      </h3>
      {children}
    </div>
  );
};

export default Section;
