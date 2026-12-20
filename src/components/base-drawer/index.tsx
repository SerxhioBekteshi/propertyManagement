import { useIsMobile } from "../../hooks/useBreakpoint";
import { Button } from "../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../ui/drawer";
import { X } from "lucide-react";

interface BaseDrawerProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
  description?: string;
  onSave?: () => void;
  isSubmitLoading?: boolean;
  onOpenChange: (open: boolean) => void;
  footerActions?: React.ReactNode;
  removeDefaultActions?: boolean;
  submitTitle?: string;
  submitVariant?:
    | "link"
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | null;
  disabledSubmitButton?: boolean;
  direction?: "top" | "bottom" | "left" | "right";
  width?: number;
}

const BaseDrawer = (props: BaseDrawerProps) => {
  const {
    open,
    onClose,
    children,
    title,
    description,
    onSave,
    isSubmitLoading,
    onOpenChange,
    footerActions,
    removeDefaultActions = false,
    submitTitle = "Submit",
    submitVariant = "default",
    disabledSubmitButton,
    direction = "right",
    width = 450,
  } = props;

  const isMobile = useIsMobile();

  return (
    <Drawer
      direction={direction}
      open={open}
      onOpenChange={(val) => {
        if (!val) {
          onClose();
        }
        onOpenChange(val);
      }}
    >
      <DrawerContent
        direction={direction}
        style={
          direction === "left" || direction === "right"
            ? { width: isMobile ? "100%" : `${width}px` }
            : undefined
        }
        className="flex flex-col h-full overflow-hidden"
      >
        <DrawerHeader className="relative shrink-0 border-b border-slate-100 px-6 py-5 pr-16 text-left">
          <div>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onClose()}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X width={18} height={18} />
          </button>
        </DrawerHeader>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {/* Sticky footer */}
        <DrawerFooter className="flex shrink-0 flex-row items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
          {footerActions}
          {!removeDefaultActions && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                onClick={onClose}
                disabled={isSubmitLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitLoading || disabledSubmitButton}
                variant={submitVariant}
                className="w-fit"
                onClick={() => onSave?.()}
              >
                {isSubmitLoading ? "Saving..." : submitTitle}
              </Button>
            </>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default BaseDrawer;
