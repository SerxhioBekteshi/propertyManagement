/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  PROPERTY_AVAILABILITY_OPTIONS,
  PROPERTY_BUSINESS_TYPE_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
} from "../../../assets/enums/constants/property";
import { PropertyFiltersDTO } from "../../../types/properties";
import Modal from "../../../components/modal";
import { IOption } from "../../../types";
import { INITIAL_FILTERS } from "./filterMappings";
import Label from "../../../components/label";
import { SingleSelect } from "../../../components/single-select";
import { Button } from "../../../components/ui/button";

interface PropertyFiltersProps {
  filters: PropertyFiltersDTO;
  onChange: (filters: PropertyFiltersDTO) => void;
  cities: IOption<number>[];
  agents: IOption<number>[];
  zones: IOption<number>[];
  owners: IOption<number>[];
  loading: boolean;
}

export default function PropertyFilters({
  filters,
  onChange,
  zones,
  cities,
  agents,
  owners,
}: PropertyFiltersProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Local draft — only applied when user taps "Apply Filters"
  const [draft, setDraft] = useState<PropertyFiltersDTO>(filters);

  function update(key: keyof PropertyFiltersDTO, value: any) {
    onChange({ ...filters, [key]: value });
  }

  function updateDraft(key: keyof PropertyFiltersDTO, value: any) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  const countActiveFilters = () => {
    return Object.entries(filters).filter(([key, value]) => {
      if (value === "" || value === null || value === undefined) return false;
      if (key === "orderBy") return false;
      return true;
    }).length;
  };

  const clearFilters = () => {
    onChange(INITIAL_FILTERS);
  };

  const inputStyle = "field";

  // Desktop fields — apply immediately on change
  const desktopFilterFields = (
    <>
      <div>
        <Label>Business Type</Label>
        <SingleSelect
          options={PROPERTY_BUSINESS_TYPE_OPTIONS}
          value={filters.businessType}
          onChange={(val) => update("businessType", val)}
        />
      </div>
      <div>
        <Label>Min Price</Label>
        <input
          type="number"
          value={filters.minPrice}
          onChange={(e) => update("minPrice", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Max Price</Label>
        <input
          type="number"
          value={filters.maxPrice}
          onChange={(e) => update("maxPrice", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Bedrooms</Label>
        <input
          type="number"
          value={filters.bedrooms}
          onChange={(e) => update("bedrooms", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Bathrooms</Label>
        <input
          type="number"
          value={filters.bathrooms}
          onChange={(e) => update("bathrooms", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Property Type</Label>
        <SingleSelect
          options={PROPERTY_TYPE_OPTIONS}
          value={filters.propertyType}
          onChange={(val) => update("propertyType", val)}
        />
      </div>
      <div>
        <Label>City</Label>
        <SingleSelect
          options={cities}
          value={filters.cityId}
          onChange={(val) => update("cityId", val)}
        />
      </div>
      <div>
        <Label>Zone</Label>
        <SingleSelect<number>
          options={zones}
          value={filters.zoneId}
          onChange={(val) => update("zoneId", val)}
        />
      </div>
      <div>
        <Label>Availability</Label>
        <SingleSelect
          options={PROPERTY_AVAILABILITY_OPTIONS}
          value={filters.availability}
          onChange={(val) => update("availability", val)}
        />
      </div>
      <div>
        <Label>Assigned To</Label>
        <SingleSelect
          options={agents}
          value={filters.agentId}
          onChange={(val) => update("agentId", val)}
        />
      </div>
      <div>
        <Label>Owner</Label>
        <SingleSelect
          options={owners}
          value={filters.propertyOwnerId}
          onChange={(val) => update("propertyOwnerId", val)}
        />
      </div>
    </>
  );

  // Mobile fields — update draft only, not applied until "Apply Filters"
  const mobileFilterFields = (
    <>
      <div>
        <Label>Business Type</Label>
        <SingleSelect
          options={PROPERTY_BUSINESS_TYPE_OPTIONS}
          value={draft.businessType}
          onChange={(val) => updateDraft("businessType", val)}
        />
      </div>
      <div>
        <Label>Min Price</Label>
        <input
          type="number"
          value={draft.minPrice}
          onChange={(e) => updateDraft("minPrice", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Max Price</Label>
        <input
          type="number"
          value={draft.maxPrice}
          onChange={(e) => updateDraft("maxPrice", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Bedrooms</Label>
        <input
          type="number"
          value={draft.bedrooms}
          onChange={(e) => updateDraft("bedrooms", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Bathrooms</Label>
        <input
          type="number"
          value={draft.bathrooms}
          onChange={(e) => updateDraft("bathrooms", e.target.value)}
          className={inputStyle}
        />
      </div>
      <div>
        <Label>Property Type</Label>
        <SingleSelect
          options={PROPERTY_TYPE_OPTIONS}
          value={draft.propertyType}
          onChange={(val) => updateDraft("propertyType", val)}
        />
      </div>
      <div>
        <Label>City</Label>
        <SingleSelect
          options={cities}
          value={draft.cityId}
          onChange={(val) => updateDraft("cityId", val)}
        />
      </div>
      <div>
        <Label>Zone</Label>
        <SingleSelect<number>
          options={zones}
          value={draft.zoneId}
          onChange={(val) => updateDraft("zoneId", val)}
        />
      </div>
      <div>
        <Label>Availability</Label>
        <SingleSelect
          options={PROPERTY_AVAILABILITY_OPTIONS}
          value={draft.availability}
          onChange={(val) => updateDraft("availability", val)}
        />
      </div>
      <div>
        <Label>Assigned To</Label>
        <SingleSelect
          options={agents}
          value={draft.agentId}
          onChange={(val) => updateDraft("agentId", val)}
        />
      </div>
      <div>
        <Label>Owner</Label>
        <SingleSelect
          options={owners}
          value={draft.propertyOwnerId}
          onChange={(val) => updateDraft("propertyOwnerId", val)}
        />
      </div>
    </>
  );

  const clearButton = (
    <Button
      variant="ghost"
      size="sm"
      onClick={clearFilters}
      className="text-red-600 hover:bg-red-50 hover:text-red-700"
    >
      <X className="h-3.5 w-3.5" />
      Clear
      <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-red-700">
        {countActiveFilters()}
      </span>
    </Button>
  );

  return (
    <div className="surface relative z-10 p-4 sm:p-5">
      {/* MOBILE FILTER + CLEAR BUTTONS */}
      <div className="flex items-center gap-2 md:hidden">
        <Button
          onClick={() => {
            setDraft(filters); // sync draft with current applied filters
            setFiltersOpen(true);
          }}
          className="flex-1"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {countActiveFilters() > 0 && (
            <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-slate-900">
              {countActiveFilters()}
            </span>
          )}
        </Button>

        {countActiveFilters() > 0 && clearButton}
      </div>

      {/* DESKTOP GRID */}
      <div className="hidden gap-x-3 gap-y-4 md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {desktopFilterFields}
      </div>

      {/* ORDER BY + CLEAR */}
      <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between md:mt-5 md:border-t md:border-slate-100 md:pt-4">
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <label
            htmlFor="property-order-by"
            className="shrink-0 text-xs font-medium text-slate-500"
          >
            Sort by
          </label>
          <select
            id="property-order-by"
            value={filters.orderBy}
            onChange={(e) => update("orderBy", e.target.value)}
            className="field w-full sm:min-w-[200px]"
          >
            <option value="newest">Newest listings</option>
            <option value="oldest">Oldest listings</option>
            <option value="price_asc">Price (Low to High)</option>
            <option value="price_desc">Price (High to Low)</option>
          </select>
        </div>

        {countActiveFilters() > 0 && (
          <div className="hidden md:block">{clearButton}</div>
        )}
      </div>

      {/* MOBILE MODAL */}
      <Modal
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filters"
        description="Refine your property search"
        submitTitle="Apply Filters"
        onSave={() => {
          onChange(draft); // commit draft to real filters
          setFiltersOpen(false);
        }}
        fitContentHeight={false}
        footerActions={
          countActiveFilters() > 0 && (
            <Button
              variant="ghost"
              onClick={() => {
                setDraft(INITIAL_FILTERS);
                onChange(INITIAL_FILTERS);
                setFiltersOpen(false);
              }}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              Clear ({countActiveFilters()})
            </Button>
          )
        }
      >
        <div className="grid grid-cols-1 gap-4">{mobileFilterFields}</div>
      </Modal>
    </div>
  );
}
