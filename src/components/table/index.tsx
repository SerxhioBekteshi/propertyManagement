/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  useEffect,
  useState,
  useMemo,
  useImperativeHandle,
  useCallback,
  useRef,
  forwardRef,
} from "react";
import { useDebouncedSearch } from "../../hooks/useDebounce";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/baseTable";
import TableToolbar from "./TableToolbar";
import TablePagination from "./TablePagination";
import { TableSkeleton } from "../skeleton";
import { ErrorState } from "../error-state";
import NoResults from "../no-results";
import { motion } from "framer-motion";
import { BaseTableService } from "../../lib/Table";
import {
  FilterMapping,
  LookupFilterDTO,
  LookupRepositoryDTO,
  LookupSortingDTO,
} from "../../types/database";
import { LookupSortingDirection } from "../../assets/enums";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import React from "react";
import { NAVBAR_HEIGHT } from "../../assets/enums/constants/navbar";
import PageHeader from "../page-header";

export interface ColumnConfig {
  key: string;
  header: string;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface BaseTableRef<T> {
  refresh: () => void;
  getData: () => T[];
  reset: () => void;
}

interface BaseTableProps<T, F = any> {
  controller?: string;
  staticData?: T[];
  columns: ColumnConfig[];
  initialFilters?: F;
  filterMappings?: FilterMapping<F>[];
  renderFilters?: (filters: F, onChange: (f: F) => void) => React.ReactNode;
  onReset?: () => void;
  addButton?: React.ReactNode;
  title?: string;
  description?: string;
  clickableRow?: boolean;
  navigateToDetails?: (row: T) => void;
  onAddClick?: () => void;
  renderActions?: (row: T) => React.ReactNode;
  showSearch?: boolean;
}

const ITEMS_PER_PAGE = 10;

const BaseTableComponent = <T extends Record<string, any>, F = any>(
  props: BaseTableProps<T, F>,
  ref: React.ForwardedRef<BaseTableRef<T>>,
) => {
  const {
    controller,
    columns,
    initialFilters,
    filterMappings,
    renderFilters,
    addButton,
    title,
    description,
    clickableRow = false,
    navigateToDetails,
    onAddClick,
    staticData,
    renderActions,
    onReset,
    showSearch = true,
  } = props;

  const { searchTerm, immediateValue, updateSearch } = useDebouncedSearch();

  const [data, setData] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toolbarHeight, setToolbarHeight] = useState(0);

  const isStatic = !!staticData;
  const pageRef = useRef(0);
  const filtersRef = useRef<F | undefined>(initialFilters);

  const buildFilters = useCallback(
    (currentFilters?: F): LookupFilterDTO[] => {
      if (!filterMappings || !currentFilters) return [];
      return filterMappings
        .map((m) => {
          const value = currentFilters[m.key];
          if (value === undefined || value === null || value === "")
            return null;
          return {
            columnName: m.column,
            value:
              typeof value === "string" && !isNaN(Number(value))
                ? Number(value)
                : value,
            operation: m.operation,
          };
        })
        .filter(Boolean) as LookupFilterDTO[];
    },
    [filterMappings],
  );

  const buildSorting = useCallback((orderBy?: string): LookupSortingDTO[] => {
    switch (orderBy) {
      case "newest":
        return [
          {
            columnName: "createdDateTime",
            direction: LookupSortingDirection.Desc,
          },
        ];
      case "oldest":
        return [
          {
            columnName: "createdDateTime",
            direction: LookupSortingDirection.Asc,
          },
        ];
      case "price_asc":
        return [{ columnName: "Price", direction: LookupSortingDirection.Asc }];
      case "price_desc":
        return [
          { columnName: "Price", direction: LookupSortingDirection.Desc },
        ];
      default:
        return [];
    }
  }, []);

  const fetchData = useCallback(
    async (pageNumber: number, currentFilters?: F) => {
      if (isStatic) return;
      try {
        setLoading(true);
        const body: LookupRepositoryDTO = {
          searchTerm: searchTerm ?? "",
          pageNumber,
          pageSize: ITEMS_PER_PAGE,
          filters: buildFilters(currentFilters),
          sorting: buildSorting((currentFilters as any)?.orderBy),
        };
        const result = await BaseTableService.getAllItems<T>(
          controller ?? "",
          body,
        );
        setData(result.items);
        setTotalPages(result.totalPages);
        setTotalCount(result.totalCount);
        setCurrentPage(result.currentPage);
        setError(null);
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    },
    [controller, searchTerm, isStatic, buildFilters, buildSorting],
  );

  // ✅ Initial fetch on mount
  useEffect(() => {
    fetchData(0, filtersRef.current);
  }, []);

  // ✅ Re-fetch when search changes — resets to page 0
  useEffect(() => {
    pageRef.current = 0;
    fetchData(0, filtersRef.current);
  }, [searchTerm]);

  // ✅ Called by toolbar when filters are committed (desktop: on change, tablet: on apply)
  const handleFiltersChange = useCallback(
    (newFilters: F) => {
      pageRef.current = 0;
      filtersRef.current = newFilters;
      fetchData(0, newFilters);
    },
    [fetchData],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      pageRef.current = page;
      setCurrentPage(page);
      fetchData(page, filtersRef.current);
    },
    [fetchData],
  );

  useEffect(() => {
    if (staticData) {
      setData(staticData);
      setTotalCount(staticData.length);
      setTotalPages(1);
    }
  }, [staticData]);

  useImperativeHandle(ref, () => ({
    refresh: () => fetchData(pageRef.current, filtersRef.current),
    reset: () => {
      pageRef.current = 0;
      filtersRef.current = initialFilters;
      fetchData(0, initialFilters);
    },
    getData: () => data,
  }));

  const tableRows = useMemo(() => {
    return data.map((row, index) => (
      <motion.tr
        key={index}
        className={`group border-b border-slate-100 transition-colors hover:bg-slate-100 ${
          clickableRow ? "cursor-pointer" : ""
        }`}
        onClick={() => clickableRow && navigateToDetails?.(row)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: Math.min(index * 0.03, 0.3) }}
      >
        {columns.map((col) => (
          <TableCell key={col.key}>
            {col.render ? (
              col.render(row[col.key], row)
            ) : (
              (row[col.key] ?? <span className="text-slate-300">—</span>)
            )}
          </TableCell>
        ))}
        {renderActions && (
          <TableCell className="sticky right-0 z-10 bg-card text-right shadow-[-8px_0_8px_-8px_rgb(23_23_22/0.08)] group-hover:bg-slate-100">
            <div onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-700"
                    aria-label="Row actions"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[170px] rounded-xl border border-slate-200 bg-white p-1 shadow-float animate-in fade-in-0 zoom-in-95"
                  >
                    {renderActions(row)}
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenu>
            </div>
          </TableCell>
        )}
      </motion.tr>
    ));
  }, [data, columns, clickableRow, navigateToDetails, renderActions]);

  return (
    <div className="page-container">
      {title && (
        <PageHeader
          title={title}
          description={description}
          actions={addButton}
        />
      )}

      <div className="surface overflow-hidden">
        <TableToolbar
          searchValue={immediateValue}
          addButton={title ? undefined : addButton}
          showSearch={showSearch}
          initialFilters={initialFilters}
          onSearchChange={updateSearch}
          renderFilters={renderFilters}
          onFiltersChange={handleFiltersChange}
          onReset={onReset}
          setToolbarHeight={setToolbarHeight}
        />

        <div
          className="overflow-auto"
          style={{
            maxHeight: `max(360px, calc(100vh - ${toolbarHeight + NAVBAR_HEIGHT + 216}px))`,
          }}
        >
          <Table className="min-w-max w-full">
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.key}>{c.header}</TableHead>
                ))}
                {renderActions && (
                  <TableHead className="sticky right-0 z-10 w-[60px] bg-slate-50 text-right">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableSkeleton
                  columns={columns.length + (renderActions ? 1 : 0)}
                  rows={5}
                />
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={columns.length + (renderActions ? 1 : 0)}>
                    <ErrorState
                      message={error}
                      onRetry={() =>
                        fetchData(pageRef.current, filtersRef.current)
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : data.length !== 0 ? (
                tableRows
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columns.length + (renderActions ? 1 : 0)}>
                    <NoResults
                      title="No data found"
                      titleButton="Add new record"
                      onAddClick={onAddClick}
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {data.length != 0 && (
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalRows={totalCount}
            setCurrentPage={handlePageChange}
            loading={loading}
            error={error}
            itemsPerPage={ITEMS_PER_PAGE}
          />
        )}
      </div>
    </div>
  );
};

type BaseTableType = <T extends Record<string, any>, F = any>(
  props: BaseTableProps<T, F> & { ref?: React.Ref<BaseTableRef<T>> },
) => React.ReactElement | null;

export const BaseTable = forwardRef(
  BaseTableComponent,
) as unknown as BaseTableType;
