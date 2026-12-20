import { useState, useEffect, useRef } from "react";
import PropertyFilters from "./components/PropertyFilters";
import PropertyCard from "./components/PropertyCard";
import { Building2, Loader2, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import PageHeader from "../../components/page-header";
import ModalProperty from "./components/PropertyModal";
import {
  PropertyFiltersDTO,
  PropertyResponseDTO,
} from "../../types/properties";
import { usePagedList } from "../../hooks/usePagedList";
import { ENDPOINTS } from "../../lib/axios";
import { filterMappings, INITIAL_FILTERS } from "./components/filterMappings";
import { ErrorState } from "../../components/error-state";
import { useLocationConfigBase } from "../../hooks/useLocationConfiguration";
import { EFormMode } from "../../assets/enums";

export default function DashboardPage() {
  const [filters, setFilters] = useState<PropertyFiltersDTO>(INITIAL_FILTERS);
  const [uploadOpen, setUploadOpen] = useState<boolean>(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    cities,
    zones,
    agents,
    propertyOwners,
    loading: loadingFilters,
  } = useLocationConfigBase({
    fetch: {
      cities: true,
      zones: true,
      agents: true,
      propertyOwners: true,
    },
  });

  const {
    items: properties,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    loadMore,
    refresh,
    applyFilters,
    error,
  } = usePagedList<PropertyResponseDTO, PropertyFiltersDTO>({
    controller: ENDPOINTS.properties.getAll,
    filterMappings: filterMappings,
    initialFilters: INITIAL_FILTERS,
  });

  // infinite scroll
  const loadMoreRef = useRef(loadMore);
  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreRef.current();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [properties]);

  return (
    <div className="page-container flex flex-col gap-5">
      <PageHeader
        title="Properties"
        description={
          loading
            ? "Browse and manage your property listings."
            : `${totalCount} ${totalCount === 1 ? "listing" : "listings"} found`
        }
        className="mb-0"
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        }
      />

      <PropertyFilters
        filters={filters}
        onChange={(newFilters) => {
          setFilters(newFilters);
          applyFilters(newFilters);
        }}
        zones={zones}
        cities={cities}
        agents={agents}
        owners={propertyOwners}
        loading={loadingFilters}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200               bg-white shadow-soft"
            >
              <div className="aspect-[4/3] bg-slate-200/70" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-3/4 rounded-md bg-slate-200/70" />
                <div className="h-3 w-1/2 rounded-md bg-slate-100" />
                <div className="flex gap-3 pt-2">
                  <div className="h-3 w-16 rounded-md bg-slate-100" />
                  <div className="h-3 w-16 rounded-md bg-slate-100" />
                  <div className="h-3 w-16 rounded-md bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error != "" ? (
        <div className="surface">
          <ErrorState message={error} onRetry={refresh} />
        </div>
      ) : properties.length === 0 ? (
        <div className="surface flex flex-col items-center justify-center px-6 py-24 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">
            <Building2 className="h-6 w-6 text-slate-400" />
          </div>
          <h3 className="mb-1 text-base font-semibold text-slate-900">
            No properties found
          </h3>
          <p className="max-w-sm text-sm text-slate-500">
            No listings match your current filters. Try adjusting or clearing
            them.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {properties.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={index}
                onSaved={() => refresh()}
              />
            ))}
          </div>

          <div
            ref={sentinelRef}
            className="flex items-center justify-center py-6"
          >
            {loadingMore && (
              <div className="flex items-center gap-2 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading more...</span>
              </div>
            )}
            {!hasMore && properties.length > 0 && (
              <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <span className="h-px w-8 bg-slate-200" />
                All {totalCount} listings loaded
                <span className="h-px w-8 bg-slate-200" />
              </p>
            )}
          </div>
        </>
      )}

      {uploadOpen && (
        <ModalProperty
          key={"create"}
          onOpenChange={(open) => {
            setUploadOpen(open);
          }}
          open={uploadOpen}
          onSave={() => {
            setUploadOpen(false);
            refresh();
          }}
          formMode={EFormMode.Create}
          defaultValues={null}
        />
      )}
    </div>
  );
}
