import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "../ui/button";
import { useIsTablet } from "../../hooks/useBreakpoint";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface TablePaginationProps<_T> {
  totalRows: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  itemsPerPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
}

const TablePagination = <T,>(props: TablePaginationProps<T>) => {
  const {
    totalRows,
    loading,
    error,
    currentPage,
    itemsPerPage,
    setCurrentPage,
    totalPages,
  } = props;

  const startIndex = currentPage * itemsPerPage;
  const isTablet = useIsTablet();

  // Build a window of up to 3 page indices centered around currentPage
  const pageWindow = Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
    const start = Math.min(
      Math.max(0, currentPage - 1),
      Math.max(0, totalPages - 3),
    );
    return start + i;
  });

  return (
    !loading &&
    !error &&
    totalRows > 0 && (
      <div className="border-t border-slate-100 bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-slate-500">
            <span className="hidden xs:inline">
              Showing{" "}
              <span className="font-medium text-slate-900">
                {startIndex + 1}–{Math.min(startIndex + itemsPerPage, totalRows)}
              </span>{" "}
              of <span className="font-medium text-slate-900">{totalRows}</span>{" "}
              results
            </span>
            {/* +1 for human-readable display */}
            <span className="xs:hidden">
              Page {currentPage + 1} of {totalPages}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 sm:justify-end">
            <div className="hidden sm:flex">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setCurrentPage(0)}
                disabled={currentPage === 0 || loading}
                aria-label="First page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setCurrentPage(Math.max(currentPage - 1, 0))}
              disabled={currentPage === 0 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-1">
              {!isTablet &&
                pageWindow.map((page) => (
                  <Button
                    key={page}
                    variant={page === currentPage ? "default" : "ghost"}
                    className={`h-9 min-w-9 px-3 tabular-nums ${
                      page === currentPage ? "" : "text-slate-600"
                    }`}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    disabled={loading}
                    aria-label={`Go to page ${page + 1}`}
                    aria-current={page === currentPage ? "page" : undefined}
                  >
                    {/* +1 so buttons show 1-based numbers to the user */}
                    {page + 1}
                  </Button>
                ))}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() =>
                setCurrentPage(Math.min(currentPage + 1, totalPages - 1))
              }
              disabled={currentPage === totalPages - 1 || loading}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            <div className="hidden sm:flex">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setCurrentPage(totalPages - 1)}
                disabled={currentPage === totalPages - 1 || loading}
                aria-label="Last page"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default TablePagination;
