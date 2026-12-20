import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

type ModalSize =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "4xl"
  | "6xl"
  | "7xl"
  | "full";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  onOpenChange: (open: boolean) => void;
  title: string;
  children?: React.ReactNode;
  description?: string | React.ReactNode;
  descriptionUnderTitle?: boolean;
  onSave?: () => void;
  isSubmitLoading?: boolean;
  fitContentHeight?: boolean;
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
  isDeleteDialog?: boolean;

  size?: ModalSize; // ✅ NEW
}

const Modal = (props: ModalProps) => {
  const {
    open,
    onClose,
    children,
    title,
    description,
    descriptionUnderTitle = true,
    onSave,
    isSubmitLoading,
    onOpenChange,
    fitContentHeight = false,
    footerActions,
    removeDefaultActions = false,
    submitTitle = "Submit",
    submitVariant = "default",
    disabledSubmitButton,
    isDeleteDialog = false,
    size = "6xl", // ✅ default size
  } = props;

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) {
          onClose();
        }
        onOpenChange(val);
      }}
    >
      <DialogContent
        size={size}
        className={`${
          fitContentHeight
            ? ""
            : size === "7xl" || size === "full"
              ? "max-h-[94vh]"
              : "max-h-[90vh]"
        } flex flex-col p-0`}
      >
        {/* Header */}
        <div className="border-b border-slate-100 px-6 pb-4 pt-5 pr-14">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {descriptionUnderTitle && description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {!descriptionUnderTitle && description ? description : children}
        </div>

        {/* Footer */}
        {!removeDefaultActions && (
          <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
            <DialogFooter className="flex flex-row items-center justify-end gap-2">
              {footerActions}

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
                variant={isDeleteDialog ? "destructive" : submitVariant}
                className="w-fit"
                onClick={() => {
                  if (onSave) onSave();
                }}
              >
                {isSubmitLoading
                  ? isDeleteDialog
                    ? "Deleting..."
                    : "Saving..."
                  : isDeleteDialog
                    ? "Delete"
                    : submitTitle}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Modal;
