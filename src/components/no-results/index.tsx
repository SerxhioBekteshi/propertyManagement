interface NoResultsProps {
  title: string;
  description?: string;
  onAddClick?: () => void;
  titleButton?: string;
  isSingle?: boolean;
}

import { Button } from "../ui/button";
import { Inbox, Plus } from "lucide-react";

const NoResults = (props: NoResultsProps) => {
  const { title, description, onAddClick, titleButton } = props;

  return (
    <div className="flex w-full flex-col items-center justify-center py-14">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">
        <Inbox className="h-6 w-6 text-slate-400" />
      </div>
      <div className="max-w-md text-center">
        <div className="text-base font-semibold text-slate-900">{title}</div>
        <div className="mt-1 text-sm text-slate-500">
          {description ?? "Try adjusting your search or filters."}
        </div>
      </div>
      {titleButton && onAddClick && (
        <Button onClick={onAddClick} size="sm" className="mt-5">
          <Plus size={16} />
          {titleButton}
        </Button>
      )}
    </div>
  );
};
export default NoResults;
