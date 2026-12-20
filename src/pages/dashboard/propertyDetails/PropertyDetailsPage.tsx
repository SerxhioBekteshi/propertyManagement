/* eslint-disable @typescript-eslint/no-explicit-any */
import { ReactNode, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Layers,
  Info,
  CheckCircle2,
  Clock,
  Building2,
  ChevronLeft,
  ChevronRight,
  Square,
  TreeDeciduous,
  Hand,
  FileText,
  Sparkles,
  ArrowUpRight,
  Phone,
  User as UserIcon,
} from "lucide-react";
import { PropertyResponseDTO } from "../../../types/properties";
import { PropertiesService } from "../../../lib/Properties";
import { useAuth } from "../../../contexts/AuthContext";
import { ERoles } from "../../../assets/enums";
import MapPicker from "../../../components/MapPicker";
import PropertyDetailsItem from "../components/PropertyDetailsItem";
import { formatDate, getPhoneWithPrefix, parseList } from "../helpers";
import PropertyDetailsStat from "../components/PropertyDetailsStat";
import { STATUS_COLORS } from "../../../utils/styles";

const resolveSrc = (url: string) =>
  url?.startsWith("http")
    ? url
    : `${import.meta.env.VITE_APP_BACKEND_API_URL}/${url.replace(/^\//, "")}`;

// A titled block inside the main content card
function Block({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 [&_svg]:h-[18px] [&_svg]:w-[18px]">
          {icon}
        </span>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-1 mt-6 border-b border-slate-100 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700 first:mt-0">
      {children}
    </h3>
  );
}

const SpecGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">{children}</div>
);

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState<PropertyResponseDTO>();
  const [isLoading, setIsLoading] = useState(true);

  const getPropertyDetails = async () => {
    setIsLoading(true);
    try {
      const res = await PropertiesService.getPropertyById(Number(id), true);
      if (res.data) {
        setProperty(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getPropertyDetails();
  }, [id]);

  const [imgIndex, setImgIndex] = useState(0);

  const publicImages: { url: string; private: boolean }[] = (
    property?.existingImageUrls ?? []
  ).map((u) => ({ url: u, private: false }));

  const privateImages: { url: string; private: boolean }[] = (
    property?.existingPrivateImageUrls ?? []
  ).map((u) => ({ url: u, private: true }));

  const images: { url: string; private: boolean }[] =
    publicImages.length + privateImages.length > 0
      ? [...publicImages, ...privateImages]
      : [
          {
            url: "https://placehold.co/800x600/e2e8f0/94a3b8?text=No+Image+Available",
            private: false,
          },
        ];

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">
            Loading property...
          </p>
        </div>
      </div>
    );
  }

  if (!property) return <NotFound navigate={navigate} />;

  const canViewOwnerDetails =
    user?.role == ERoles.Admin.toString() ||
    user?.id == property.agentId ||
    user?.id == property.propertyOwner?.assignedToId;

  const canSeeAgentDesc =
    user?.role == ERoles.Admin || property.agentId == user?.id;
  const hasPropertyDesc = !!property.description;
  const hasAgentDesc = canSeeAgentDesc && !!property.agentDescription;

  const nextImg = () => setImgIndex((prev) => (prev + 1) % images.length);
  const prevImg = () =>
    setImgIndex((prev) => (prev - 1 + images.length) % images.length);

  const hasCoords = !!(property.latitude && property.longitude);
  // Used to open the map on the right street when no exact pin was saved
  const locationQuery = [
    property.address,
    property.streetName,
    property.zoneName,
    property.cityName,
    property.divisionName,
    property.country,
  ]
    .filter(Boolean)
    .join(", ");

  const area = (v?: number) => (v ? `${v} m²` : "—");
  const facts = [
    { icon: <BedDouble />, label: "Bedrooms", value: property.bedrooms ?? "—" },
    { icon: <Bath />, label: "Bathrooms", value: property.bathrooms ?? "—" },
    { icon: <Maximize2 />, label: "Interior", value: area(property.interiorArea) },
    { icon: <Layers />, label: "Gross area", value: area(property.grossArea) },
    {
      icon: <TreeDeciduous />,
      label: "Land area",
      value: area(property.landArea),
    },
    { icon: <Square />, label: "Balcony", value: area(property.balconyArea) },
  ];

  const ownerName =
    canViewOwnerDetails &&
    property.propertyOwner?.firstName &&
    property.propertyOwner?.lastName
      ? `${property.propertyOwner.firstName} ${property.propertyOwner.lastName}`
      : null;
  const ownerPhone =
    canViewOwnerDetails && property.propertyOwner?.phoneNumber
      ? getPhoneWithPrefix(
          property.propertyOwner.phoneNumber,
          property.propertyOwner.nationality,
        )
      : null;

  const documentationTone =
    property.documentation === "yes"
      ? "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30"
      : property.documentation === "no"
        ? "bg-rose-400/15 text-rose-300 ring-rose-400/30"
        : "bg-amber-400/15 text-amber-300 ring-amber-400/30";

  const agentInitials = (property.agent ?? "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const portals = parseList(property.portalsToPublish);

  const darkRow = (label: string, content: ReactNode) => (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <span className="text-right text-sm font-medium text-white">
        {content}
      </span>
    </div>
  );
  const dash = <span className="text-slate-500">—</span>;

  return (
    <div className="page-container space-y-8 pb-16">
      {/* BACK */}
      <button
        onClick={() => navigate(-1)}
        className="group -ml-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        Back to Listings
      </button>

      {/* TITLE + PRICE */}
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(property.businessType === "Rent" ||
              property.businessType === "Sale") && (
              <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                {property.businessType === "Rent" ? "For Rent" : "For Sale"}
              </span>
            )}
            {property.status && (
              <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold capitalize text-slate-700">
                <span
                  className={`h-2 w-2 rounded-full ${
                    STATUS_COLORS[property.status] || "bg-slate-400"
                  }`}
                />
                {property.status.replace(/_/g, " ")}
              </span>
            )}
            {property.exclusive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-800">
                <CheckCircle2 className="h-3 w-3" />
                Exclusive
              </span>
            )}
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {property.title || "Untitled property"}
          </h1>

          <p className="flex items-start gap-2 text-sm text-slate-500">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              {[
                property.address,
                property.streetName,
                property.zoneName,
                property.cityName,
                property.divisionName,
              ]
                .filter(Boolean)
                .join(", ") || "Location not specified"}
            </span>
          </p>
        </div>

        <div className="shrink-0 lg:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400">
            {property.businessType === "Rent" ? "Monthly Rent" : "Sale Price"}
          </p>
          <p
            className={`mt-1 font-semibold leading-none tracking-tight text-slate-900 ${
              property.priceUponRequest || !property.price
                ? "text-2xl"
                : "text-4xl"
            }`}
          >
            {property.priceUponRequest || !property.price
              ? "Price on Request"
              : `€${property.price.toLocaleString()}`}
          </p>
          {property.priceForM2 && !property.priceUponRequest && (
            <p className="mt-2 text-sm text-slate-500">
              €{property.priceForM2.toLocaleString()} / m²
            </p>
          )}
        </div>
      </header>

      {/* GALLERY + MAP — 6 / 6 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {/* Gallery */}
        <div className="group relative h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-soft sm:h-[420px] lg:h-[500px]">
          {images.map((img, i) => (
            <img
              key={img.url}
              src={resolveSrc(img.url)}
              loading="eager"
              draggable={false}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
              style={{
                opacity: i === imgIndex ? 1 : 0,
                zIndex: i === imgIndex ? 1 : 0,
              }}
            />
          ))}

          {/* Swipe support */}
          <div
            className="absolute inset-0 z-10 cursor-grab select-none active:cursor-grabbing"
            onPointerDown={(e) => {
              const startX = e.clientX;
              const onUp = (ev: PointerEvent) => {
                const dx = ev.clientX - startX;
                if (dx < -40) nextImg();
                if (dx > 40) prevImg();
                window.removeEventListener("pointerup", onUp);
              };
              window.addEventListener("pointerup", onUp);
            }}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[11] h-28 bg-gradient-to-t from-black/60 to-transparent" />

          {images[imgIndex]?.private && (
            <div className="absolute left-4 top-4 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
              <Hand className="h-3 w-3" />
              Private
            </div>
          )}

          <div className="absolute right-4 top-4 z-20 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
            {imgIndex + 1} / {images.length}
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={prevImg}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 opacity-0 shadow-md transition-all hover:bg-white group-hover:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={nextImg}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 opacity-0 shadow-md transition-all hover:bg-white group-hover:opacity-100"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* Thumbnails */}
              <div className="absolute inset-x-3 bottom-3 z-20 flex gap-2 overflow-x-auto pb-0.5">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIndex(i)}
                    aria-label={`Show image ${i + 1}`}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      i === imgIndex
                        ? "border-white shadow-lg"
                        : "border-white/30 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={resolveSrc(img.url)}
                      loading="lazy"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    {img.private && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Hand className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Map + location, kept together */}
        <div className="surface flex flex-col overflow-hidden lg:h-[500px]">
          <div className="relative h-[300px] lg:h-auto lg:min-h-0 lg:flex-1">
            {hasCoords || locationQuery ? (
              <>
                <MapPicker
                  readOnly
                  initialLat={property.latitude}
                  initialLng={property.longitude}
                  fallbackQuery={locationQuery}
                  className="h-full !rounded-none !border-0"
                />
                {hasCoords && (
                  <a
                    href={`https://www.google.com/maps?q=${property.latitude},${property.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-md backdrop-blur-sm transition-colors hover:bg-white"
                  >
                    <MapPin className="h-3.5 w-3.5 text-red-600" />
                    Open in Google Maps
                    <ArrowUpRight className="h-3 w-3 text-slate-400" />
                  </a>
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-50">
                <MapPin className="h-6 w-6 text-slate-300" />
                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  No location set
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 bg-card px-5 pb-2 pt-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
              <MapPin className="h-3.5 w-3.5" />
              Location
            </p>
            <div className="grid grid-cols-2 gap-x-5 sm:grid-cols-3">
              <PropertyDetailsItem
                layout="stacked"
                label="Country"
                value={property.country}
                capitalize
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Division"
                value={property.divisionName}
                capitalize
              />
              <PropertyDetailsItem
                layout="stacked"
                label="City"
                value={property.cityName}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Zone"
                value={property.zoneName}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Street"
                value={
                  property.streetName?.toLowerCase().includes("street")
                    ? property.streetName.replace(/street/gi, "").trim()
                    : property.streetName
                }
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Address"
                value={property.address}
              />
            </div>
          </div>
        </div>
      </section>

      {/* KEY FACTS */}
      <section className="surface flex flex-wrap gap-px overflow-hidden bg-slate-100">
        {facts.map((f) => (
          <PropertyDetailsStat
            key={f.label}
            icon={f.icon}
            label={f.label}
            value={f.value}
          />
        ))}
      </section>

      {/* CONTENT */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* MAIN — one card, sectioned */}
        <div className="surface divide-y divide-slate-100 lg:col-span-2">
          <Block icon={<Info />} title="About this property">
            <div className="space-y-5">
              <p
                className={`whitespace-pre-line leading-relaxed ${
                  hasPropertyDesc ? "text-slate-600" : "text-sm text-slate-400"
                }`}
              >
                {hasPropertyDesc
                  ? property.description
                  : "No description provided."}
              </p>

              {hasAgentDesc && (
                <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                    Agent note
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {property.agentDescription}
                  </p>
                </div>
              )}

              {property.comments && (
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Comments
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {property.comments}
                  </p>
                </div>
              )}
            </div>
          </Block>

          <Block icon={<Building2 />} title="Specifications">
            <SubHeading>Classification</SubHeading>
            <SpecGrid>
              <PropertyDetailsItem
                layout="stacked"
                label="Main Type"
                value={property.mainType}
                capitalize
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Property Type"
                value={property.propertyType}
                capitalize
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Availability"
                value={property.availability}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Furnished"
                value={property.furnished?.replace(/_/g, " ")}
                capitalize
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Orientation"
                value={property.propertyOrientation}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Expiration Date"
                value={
                  property.expirationDate
                    ? formatDate(property.expirationDate.toString())
                    : null
                }
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Exclusive"
                value={property.exclusive}
                isBoolean
              />
            </SpecGrid>

            <SubHeading>Facilities & timeline</SubHeading>
            <SpecGrid>
              <PropertyDetailsItem
                layout="stacked"
                label="Elevator"
                value={property.elevator}
                isYesNo
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Parking"
                value={property.parking}
                isYesNo
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Being Lived"
                value={property.beingLived}
                isYesNo
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Communal Charge"
                value={property.communalCharger}
                isYesNo
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Floor"
                value={property.floor}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Year Built"
                value={property.yearOfConstruction}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Year Renovated"
                value={property.yearOfRenovation}
              />
            </SpecGrid>
          </Block>

          <Block icon={<Clock />} title="Listing info">
            <SpecGrid>
              <PropertyDetailsItem
                layout="stacked"
                label="Published"
                value={property.publishToPortal}
                isBoolean
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Created by"
                value={property.createdBy}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Created"
                value={
                  property.createdDateTime
                    ? formatDate(property.createdDateTime)
                    : null
                }
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Modified by"
                value={property.modifiedBy}
              />
              <PropertyDetailsItem
                layout="stacked"
                label="Modified"
                value={
                  property.modifiedDateTime
                    ? formatDate(property.modifiedDateTime)
                    : null
                }
              />
            </SpecGrid>

            {portals.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Portals
                </span>
                {portals.map((p: string) => {
                  const url = p.startsWith("http") ? p : `https://${p}`;
                  return (
                    <a
                      key={p}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-1 text-[11px] font-medium text-brand-800 transition-colors hover:bg-brand-100"
                    >
                      {p}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  );
                })}
              </div>
            )}
          </Block>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-card-hover">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/15 blur-3xl" />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-300">
                Contacts
              </p>

              {property.agentId != user?.id && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-slate-900">
                    {agentInitials || <UserIcon className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Assigned agent
                    </p>
                    <p className="truncate text-base font-semibold">
                      {property.agent || dash}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 divide-y divide-white/10 border-t border-white/10">
                {darkRow("Owner", ownerName ?? dash)}
                {darkRow(
                  "Phone",
                  ownerPhone ? (
                    <a
                      href={`tel:${ownerPhone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-1.5 text-brand-300 transition-colors hover:text-brand-200"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {ownerPhone}
                    </a>
                  ) : (
                    dash
                  ),
                )}
                {darkRow("Typology", property.ownersTypology || dash)}
                {darkRow(
                  "Documentation",
                  property.documentation ? (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${documentationTone}`}
                    >
                      {property.documentation.replace(/_/g, " ")}
                    </span>
                  ) : (
                    dash
                  ),
                )}
              </div>

              {property.existingFileUrls &&
                property.existingFileUrls.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Documents
                    </p>
                    {property.existingFileUrls.map(
                      (fileUrl: string, i: number) => {
                        const fileName =
                          decodeURIComponent(fileUrl.split("/").pop() ?? "") ||
                          `Document ${i + 1}`;
                        return (
                          <a
                            key={fileUrl}
                            href={resolveSrc(fileUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 transition-colors hover:bg-white/10"
                          >
                            <FileText className="h-4 w-4 shrink-0 text-brand-300" />
                            <span className="flex-1 truncate text-xs font-medium text-slate-200">
                              {fileName}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-colors group-hover:text-white" />
                          </a>
                        );
                      },
                    )}
                  </div>
                )}
            </div>
          </div>

          {typeof property.opportunityCount === "number" &&
            property.opportunityCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/opportunities?zone=${encodeURIComponent(property.zoneName ?? "")}`,
                  )
                }
                className="group flex w-full items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left transition-colors hover:bg-emerald-100"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-emerald-900">
                    {property.opportunityCount} opportunit
                    {property.opportunityCount === 1 ? "y" : "ies"} in{" "}
                    {property.zoneName}
                  </span>
                  <span className="block text-xs text-emerald-700">
                    Buyers matching this zone
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            )}
        </aside>
      </div>
    </div>
  );
}

function NotFound({ navigate }: any) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Property not found</h1>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-xl font-medium"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
