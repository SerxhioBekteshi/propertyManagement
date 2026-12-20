import { useState, useRef, useEffect } from "react";
import {
  Building2,
  LogOut,
  ChevronDown,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Target,
  Globe,
  Map as MapIcon,
  Landmark,
  Layers,
  MapPin,
  MapPinned,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";

export const countryFlags: Record<string, string> = {
  AL: "/images/flags/al.png",
  GR: "/images/flags/gr.png",
};

type NavItem = {
  to: string;
  label: string;
  icon: React.ElementType;
};

const primaryLinks: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/contacts", label: "Contacts", icon: Users },
  { to: "/opportunities", label: "Opportunities", icon: Target },
];

const secondaryLinks: NavItem[] = [
  { to: "/countries", label: "Countries", icon: Globe },
  { to: "/divisions", label: "Divisions", icon: MapIcon },
  { to: "/cities", label: "Cities", icon: Landmark },
  { to: "/zones", label: "Zones", icon: Layers },
  { to: "/streets", label: "Streets", icon: MapPinned },
];

const desktopLinkClass = (isActive: boolean) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-slate-900 text-white shadow-sm"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

const Flag = ({ code }: { code?: string }) =>
  code && countryFlags[code] ? (
    <img
      src={countryFlags[code]}
      alt={code}
      className="h-3.5 w-5 rounded-[3px] object-cover ring-1 ring-black/10"
    />
  ) : null;

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const [morePos, setMorePos] = useState({ top: 0, left: 0 });
  const navigate = useNavigate();
  const location = useLocation();

  const closeAll = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    setMoreOpen(false);
  };

  useEffect(() => {
    closeAll();
  }, [location.pathname]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !moreRef.current?.contains(target) &&
        !moreMenuRef.current?.contains(target)
      ) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleMore = () => {
    const rect = moreRef.current?.getBoundingClientRect();
    if (rect) setMorePos({ top: rect.bottom + 8, left: rect.left });
    setMoreOpen((p) => !p);
  };

  const secondaryActive = secondaryLinks.some((l) =>
    location.pathname.startsWith(l.to),
  );

  const initials =
    (user?.firstName?.[0] ?? user?.userName?.[0] ?? "U").toUpperCase() +
    (user?.lastName?.[0] ?? "").toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* LEFT */}
          <div className="flex shrink-0 items-center gap-3">
            {/* Hamburger — below md */}
            <button
              className="-ml-1.5 rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
              onClick={() => {
                setMenuOpen(false);
                setMobileOpen(!mobileOpen);
              }}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              className="flex items-center gap-2.5 rounded-lg"
              onClick={() => {
                if (location.pathname === "/dashboard") return;
                navigate("/dashboard");
              }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-sm ring-1 ring-slate-900/10">
                <Building2 className="h-[18px] w-[18px] text-brand-400" />
              </span>
              <span className="hidden text-left leading-tight xs:block">
                <span className="block text-[15px] font-semibold tracking-tight text-slate-900">
                  C21 Everest
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                  Property
                </span>
              </span>
            </button>
          </div>

          {/* DESKTOP NAV — md and up */}
          <nav className="hidden items-center gap-1 md:flex">
            {primaryLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => desktopLinkClass(isActive)}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}

            {/* Locations dropdown */}
            <div ref={moreRef} className="relative">
              <button
                onClick={toggleMore}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={desktopLinkClass(secondaryActive)}
              >
                <MapPin className="h-4 w-4" />
                Locations
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                />
              </button>

              {moreOpen &&
                createPortal(
                  <div
                    ref={moreMenuRef}
                    role="menu"
                    className="fixed z-[99999] w-52 animate-in fade-in-0 zoom-in-95 rounded-xl border border-slate-200 bg-white p-1.5 shadow-float"
                    style={{ top: morePos.top, left: morePos.left }}
                  >
                    {secondaryLinks.map(({ to, label, icon: Icon }) => {
                      const active = location.pathname.startsWith(to);
                      return (
                        <button
                          key={to}
                          role="menuitem"
                          onClick={() => {
                            setMoreOpen(false);
                            navigate(to);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            active
                              ? "bg-brand-50 font-medium text-slate-900"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${active ? "text-brand-700" : "text-slate-400"}`}
                          />
                          {label}
                        </button>
                      );
                    })}
                  </div>,
                  document.body,
                )}
            </div>
          </nav>

          {/* USER */}
          <div className="relative flex items-center gap-3">
            <button
              onClick={() => {
                setMobileOpen(false);
                setMenuOpen(!menuOpen);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 shadow-xs transition-colors hover:bg-slate-50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-brand-300">
                {initials}
              </span>

              <span className="hidden text-left sm:block">
                <span className="block text-[13px] font-medium leading-tight text-slate-900">
                  {user?.userName || "User"}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-none text-slate-400">
                  <span className="capitalize">{user?.role}</span>
                  <Flag code={user?.country} />
                </span>
              </span>

              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {menuOpen &&
              createPortal(
                <div
                  role="menu"
                  className="fixed right-4 top-[68px] z-[99999] w-64 animate-in fade-in-0 zoom-in-95 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-float sm:right-6 lg:right-8"
                >
                  <div className="flex items-start gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-brand-300">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="truncate">
                          {user?.firstName} {user?.lastName}
                        </span>
                        <Flag code={user?.country} />
                      </p>
                      <p className="text-xs capitalize text-slate-500">
                        {user?.role}
                      </p>
                      {user?.description && (
                        <p className="mt-1 text-xs leading-snug text-slate-400">
                          {user.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-1.5">
                    <button
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        signOut();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>,
                document.body,
              )}
          </div>
        </div>
      </header>

      {/* MOBILE MENU — below md */}
      {mobileOpen &&
        createPortal(
          <div className="md:hidden">
            <div
              className="fixed inset-0 top-16 z-[998] bg-slate-950/30"
              onClick={() => setMobileOpen(false)}
            />
            <nav className="fixed inset-x-0 top-16 z-[999] max-h-[calc(100vh-4rem)] animate-in slide-in-from-top-2 fade-in-0 overflow-y-auto rounded-b-2xl border-b border-slate-200 bg-white p-3 shadow-float">
              <div className="flex flex-col gap-1">
                {primaryLinks.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </div>

              <p className="mb-1 mt-4 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Locations
              </p>
              <div className="flex flex-col gap-1">
                {secondaryLinks.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </nav>
          </div>,
          document.body,
        )}

      {/* BACKDROP — user menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[99998]" onClick={() => setMenuOpen(false)} />
      )}
    </>
  );
}
