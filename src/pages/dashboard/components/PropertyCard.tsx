import { useState } from "react";
import {
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  ArrowUpRight,
  Sparkles,
  Pencil,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PropertyResponseDTO } from "../../../types/properties";
import { useAuth } from "../../../contexts/AuthContext";
import { EFormMode, ERoles } from "../../../assets/enums";
import {
  AVAILABILITY_STYLES,
  BUSINESS_TYPE_LABELS,
  STATUS_COLORS,
} from "../../../utils/styles";
import { PropertiesService } from "../../../lib/Properties";
import ModalProperty from "./PropertyModal";

interface PropertyCardProps {
  property: PropertyResponseDTO;
  onClick?: () => void;
  onSaved?: () => void; // called after a successful edit, so the parent can refetch the list
  index?: number;
}

export default function PropertyCard({
  property,
  onClick,
  onSaved,
}: PropertyCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [editModel, setEditModel] = useState<PropertyResponseDTO | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isFetchingEdit, setIsFetchingEdit] = useState(false);

  const statusColorClass =
    STATUS_COLORS[property.status ?? ""] || "bg-slate-400";

  const availabilityClass =
    AVAILABILITY_STYLES[property.availability ?? ""] ||
    "bg-slate-100 text-slate-700 border-slate-200";

  const price = property.price
    ? new Intl.NumberFormat("en-EU", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(property.price)
    : "Price on request";

  const imageUrl = import.meta.env.VITE_APP_BACKEND_API_URL?.includes(
    "localhost",
  )
    ? "https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg"
    : property.mainImage
      ? `${import.meta.env.VITE_APP_BACKEND_API_URL}/${property.mainImage}`
      : "https://placehold.co/800x600/e2e8f0/94a3b8?text=No+Image+Available";

  const isAdmin = user?.role !== ERoles.Agent.toString();

  const goToDetails = () => navigate(`/property/${property.id}/details`);

  const handleEditClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFetchingEdit(true);
    try {
      const res = await PropertiesService.getPropertyById(property.id, false);
      if (res.data) {
        setEditModel(res.data);
        setModalOpen(true);
      }
    } finally {
      setIsFetchingEdit(false);
    }
  };

  const location = [property.cityName, property.zoneName, property.streetName]
    .filter(Boolean)
    .join(", ");

  const agentInitials = (property.agent ?? "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const features = [
    {
      icon: BedDouble,
      value: property.bedrooms ?? "—",
      label: "Beds",
    },
    {
      icon: Bath,
      value: property.bathrooms ?? "—",
      label: "Baths",
    },
    {
      icon: Maximize2,
      value: property.interiorArea ? `${property.interiorArea} m²` : "—",
      label: "Area",
    },
  ];

  return (
    <>
      <article
        onClick={onClick ?? goToDetails}
        className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-card-hover"
      >
        {/* IMAGE */}
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={imageUrl}
            alt={property.title ?? "Property"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20" />

          {/* TOP LEFT — business type */}
          {BUSINESS_TYPE_LABELS[property.businessType ?? ""] && (
            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-900 shadow-sm backdrop-blur-sm">
              {BUSINESS_TYPE_LABELS[property.businessType ?? ""]}
            </span>
          )}

          {/* TOP RIGHT — edit */}
          {user?.role == ERoles.Admin && (
            <button
              type="button"
              onClick={handleEditClick}
              disabled={isFetchingEdit}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-slate-900 disabled:opacity-50"
              aria-label="Edit property"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}

          {/* BOTTOM — status + opportunities */}
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
            {property.status ? (
              <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium capitalize text-white backdrop-blur-sm">
                <span className={`h-2 w-2 rounded-full ${statusColorClass}`} />
                {property.status.replace(/_/g, " ")}
              </span>
            ) : (
              <span />
            )}

            {typeof property.opportunityCount === "number" &&
              property.opportunityCount !== 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(
                      `/opportunities?zone=${encodeURIComponent(property.zoneName ?? "")}`,
                    );
                  }}
                  className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600"
                  title="Opportunities in this zone"
                >
                  <Sparkles className="h-3 w-3" />
                  {property.opportunityCount} in zone
                </button>
              )}
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                {property.propertyType?.replace(/_/g, " ") ?? "Property"}
              </p>
              <p className="mt-1 text-2xl font-semibold leading-none tracking-tight text-slate-900">
                {price}
              </p>
            </div>
            {property.availability && (
              <span
                className={`mt-0.5 shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${availabilityClass}`}
              >
                {property.availability.replace(/_/g, " ")}
              </span>
            )}
          </div>

          <h3 className="mt-3 line-clamp-1 text-[15px] font-medium text-slate-800">
            {property.title || "Untitled property"}
          </h3>

          {location && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{location}</span>
            </p>
          )}

          {/* FEATURES */}
          <div className="mt-4 flex divide-x divide-slate-100 rounded-xl bg-slate-50 py-2.5">
            {features.map(({ icon: Icon, value, label }) => (
              <div
                key={label}
                className="flex flex-1 flex-col items-center gap-0.5 px-2"
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Icon className="h-3.5 w-3.5 text-slate-400" />
                  {value}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* FOOTER */}
          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            {isAdmin && property.agent ? (
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-semibold text-brand-300">
                  {agentInitials}
                </span>
                <span className="max-w-[120px] truncate text-xs text-slate-500">
                  {property.agent}
                </span>
              </div>
            ) : (
              <span />
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToDetails();
              }}
              className="flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-900 transition-colors group-hover:text-brand-700"
            >
              View details
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </article>

      {modalOpen && (
        <ModalProperty
          key={editModel?.id}
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
          }}
          defaultValues={editModel}
          formMode={EFormMode.Edit}
          onSave={() => {
            onSaved?.();
            setModalOpen(false);
            setEditModel(null);
          }}
        />
      )}
    </>
  );
}
