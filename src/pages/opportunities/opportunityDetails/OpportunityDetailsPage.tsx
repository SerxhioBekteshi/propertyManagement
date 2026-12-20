import { ReactNode, useEffect, useState } from "react";
import { OpportunityResponseDTO } from "../../../types/opportunities";
import { OpportunitieService } from "../../../lib/Opportunity";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  User,
  Info,
  Target,
  Home,
  Wallet,
  CalendarDays,
  Building2,
} from "lucide-react";
import { ERoles } from "../../../assets/enums";
import { useAuth } from "../../../contexts/AuthContext";
import { fmt, fmtDate, fmtMoney, renderLeadSource } from "../helpers";
import OpportunityBadge from "../components/OpportunityBadge";
import {
  AVAILABILITY_STYLES,
  BUSINESS_TYPE_STYLES,
  PAYMENT_TYPE_STYLES,
  SALES_STAGE_STYLES,
} from "../../../utils/styles";
import CountryFlag from "../../../components/flags/CountryFlag";
import { FURNISHED_ICONS } from "../../dashboard/helpers";

const DOCUMENTATION_STYLES: Record<string, string> = {
  yes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  no: "bg-rose-50 text-rose-700 border-rose-200",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200",
};

const YES_NO_STYLES: Record<string, string> = {
  Yes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  No: "bg-slate-100 text-slate-600 border-slate-200",
};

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

// Label above value; empty values keep their label and show a dash
function Field({ label, children }: { label: string; children?: ReactNode }) {
  const empty = children == null || children === false || children === "";
  return (
    <div className="min-w-0 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div className="mt-1.5 text-sm font-medium text-slate-900">
        {empty ? <span className="text-slate-300">—</span> : children}
      </div>
    </div>
  );
}

const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">{children}</div>
);

const OpportunityDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [opportunity, setOpportunity] = useState<OpportunityResponseDTO>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      const res = await OpportunitieService.getOpportunityById(Number(id));
      if (res.data) setOpportunity(res.data);
      setIsLoading(false);
    };
    fetch();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">
            Loading opportunity...
          </p>
        </div>
      </div>
    );
  }

  if (!opportunity) return <NotFound navigate={navigate} />;

  const o = opportunity;

  const priceRange =
    o.priceFrom != null && o.priceTo != null
      ? `${fmtMoney(o.priceFrom)} – ${fmtMoney(o.priceTo)}`
      : o.priceFrom != null
        ? `From ${fmtMoney(o.priceFrom)}`
        : o.priceTo != null
          ? `Up to ${fmtMoney(o.priceTo)}`
          : "—";

  const metrics = [
    { label: "Price Range", value: priceRange, icon: Wallet },
    {
      label: "Expected Close Date",
      value: fmtDate(o.expectedCloseDate),
      icon: CalendarDays,
    },
    {
      label: "Property Type",
      value: o.propertyType ? fmt(o.propertyType) : "—",
      icon: Building2,
    },
  ];

  const range = (from?: number, to?: number) =>
    from || to ? `${from ?? 0} – ${to ?? "∞"}` : null;

  // The assigned agent is hidden only from the agent viewing their own record
  const showAgent = user?.role == ERoles.Admin.toString() || user?.id != o.agentId;

  const initials = (name?: string | null) =>
    (name ?? "")
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const dash = <span className="text-slate-500">—</span>;

  return (
    <div className="page-container space-y-8 pb-16">
      <button
        onClick={() => navigate(-1)}
        className="group -ml-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        Back
      </button>

      {/* HEADER */}
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {o.salesStage && (
              <OpportunityBadge
                value={o.salesStage}
                map={SALES_STAGE_STYLES}
                size="md"
              />
            )}
            {o.businessType && (
              <OpportunityBadge
                value={o.businessType}
                map={BUSINESS_TYPE_STYLES}
                size="md"
              />
            )}
            {o.paymentType && (
              <OpportunityBadge
                value={o.paymentType}
                map={PAYMENT_TYPE_STYLES}
                size="md"
              />
            )}
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {o.title || "Untitled opportunity"}
          </h1>

          <p className="flex items-start gap-2 text-sm text-slate-500">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              {[o.zoneName, o.cityName, o.divisionName, o.country]
                .filter(Boolean)
                .join(", ") || "Location not specified"}
            </span>
          </p>
        </div>

        <div className="shrink-0 lg:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400">
            Deal Amount
          </p>
          <p className="mt-1 text-4xl font-semibold leading-none tabular-nums tracking-tight text-slate-900">
            {fmtMoney(o.amount)}
          </p>
        </div>
      </header>

      {/* KEY FIGURES */}
      <section className="surface flex flex-wrap gap-px overflow-hidden bg-slate-100">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex min-w-[220px] flex-1 items-center gap-4 bg-card p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {label}
              </p>
              <p className="truncate text-lg font-semibold capitalize text-slate-900">
                {value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* CONTENT */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="surface divide-y divide-slate-100 lg:col-span-2">
          <Block icon={<Target />} title="Deal overview">
            <FieldGrid>
              <Field label="Sales Stage">
                {o.salesStage && (
                  <OpportunityBadge
                    value={o.salesStage}
                    map={SALES_STAGE_STYLES}
                  />
                )}
              </Field>
              <Field label="Business Type">
                {o.businessType && (
                  <OpportunityBadge
                    value={o.businessType}
                    map={BUSINESS_TYPE_STYLES}
                  />
                )}
              </Field>
              <Field label="Payment Type">
                {o.paymentType && (
                  <OpportunityBadge
                    value={o.paymentType}
                    map={PAYMENT_TYPE_STYLES}
                  />
                )}
              </Field>
              <Field label="Availability">
                {o.availability && (
                  <OpportunityBadge
                    value={o.availability}
                    map={AVAILABILITY_STYLES}
                  />
                )}
              </Field>
              <Field label="Expected Close">
                {o.expectedCloseDate ? fmtDate(o.expectedCloseDate) : null}
              </Field>
              <Field label="Rental Time">{o.rentalTime}</Field>
              <Field label="Main Lead Source">
                {o.mainLeadSource ? fmt(o.mainLeadSource) : null}
              </Field>
              <Field label="Lead Source">
                {o.leadSource ? renderLeadSource(fmt(o.leadSource)) : null}
              </Field>
              <Field label="Documentation">
                {o.documentation && (
                  <OpportunityBadge
                    value={o.documentation}
                    map={DOCUMENTATION_STYLES}
                    fallback={DOCUMENTATION_STYLES.in_progress}
                  />
                )}
              </Field>
              <Field label="Elevator">
                {typeof o.elevator === "boolean" && (
                  <OpportunityBadge
                    value={o.elevator ? "Yes" : "No"}
                    map={YES_NO_STYLES}
                  />
                )}
              </Field>
            </FieldGrid>
          </Block>

          <Block icon={<Home />} title="Property requirements">
            <FieldGrid>
              <Field label="Property Type">
                {o.propertyType ? fmt(o.propertyType) : null}
              </Field>
              <Field label="Price From">
                {o.priceFrom != null ? fmtMoney(o.priceFrom) : null}
              </Field>
              <Field label="Price To">
                {o.priceTo != null ? fmtMoney(o.priceTo) : null}
              </Field>
              <Field label="Bedrooms">
                {range(o.bedroomsFrom, o.bedroomsTo)}
              </Field>
              <Field label="Bathrooms">
                {range(o.bathroomsFrom, o.bathroomsTo)}
              </Field>
              <Field label="Area (m²)">
                {range(o.minimalArea, o.maximalArea)}
              </Field>
              <Field label="Furnished">
                {o.furnished && (
                  <span className="flex items-center gap-2 capitalize">
                    <span>
                      {FURNISHED_ICONS[String(o.furnished).toLowerCase()] ||
                        "🏠"}
                    </span>
                    {fmt(o.furnished)}
                  </span>
                )}
              </Field>
              <Field label="Floor">{o.floor}</Field>
            </FieldGrid>
          </Block>

          <Block icon={<Info />} title="Description">
            <p
              className={`whitespace-pre-line leading-relaxed ${
                o.description ? "text-slate-600" : "text-sm text-slate-400"
              }`}
            >
              {o.description || "No description provided."}
            </p>
          </Block>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-card-hover">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/15 blur-3xl" />
            <div className="relative space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-300">
                Contacts
              </p>

              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-brand-300 ring-1 ring-white/15">
                  {initials(o.propertyOwnerName) || <User className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Property owner
                  </p>
                  <p className="truncate text-base font-semibold">
                    {o.propertyOwnerName || dash}
                  </p>
                </div>
              </div>

              {showAgent && (
                <div className="flex items-center gap-3 border-t border-white/10 pt-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-slate-900">
                    {initials(o.agentName) || <User className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Assigned agent
                    </p>
                    <p className="truncate text-base font-semibold">
                      {o.agentName || dash}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="surface p-6">
            <p className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
              <MapPin className="h-3.5 w-3.5" />
              Location
            </p>
            <div className="grid grid-cols-2 gap-x-6">
              <Field label="Country">
                {o.country && (
                  <span className="capitalize">
                    <CountryFlag code={o.country} />
                  </span>
                )}
              </Field>
              <Field label="Division">{o.divisionName}</Field>
              <Field label="City">{o.cityName}</Field>
              <Field label="Zone">{o.zoneName}</Field>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default OpportunityDetails;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function NotFound({ navigate }: any) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">
          Opportunity not found
        </h1>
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
