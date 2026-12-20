import { useState, FormEvent } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Check } from "lucide-react";
import SplashScreen from "../../components/splash-screen";

const COUNTRY_OPTIONS = [
  { code: "AL", name: "Albania", flag: "/images/flags/al.png" },
  { code: "GR", name: "Greece", flag: "/images/flags/gr.png" },
];

export default function LoginPage() {
  const { signIn, loading, user } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [country, setCountry] = useState("");
  const [countryError, setCountryError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!country) {
      setCountryError("Please select your operation (Albania or Greece).");
      return;
    }
    await signIn(username, password, country);
    navigate("/dashboard");
  }
  if (loading) return <SplashScreen />;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left panel — hero */}
      <div className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:w-1/2">
        <img
          src="https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
          alt="Luxury property"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/30" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-44 items-center justify-center overflow-hidden rounded-xl bg-black shadow-xl ring-1 ring-white/15">
              <img
                src="/images/c21Everest.jpg"
                alt="C21 Everest Property"
                className="h-52 w-52 max-w-none flex-none"
              />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-white">
                Property Portal
              </h2>
              <p className="text-sm text-brand-300">
                Internal Management System
              </p>
            </div>
          </div>

          <blockquote className="max-w-md">
            <div className="mb-6 h-px w-12 bg-brand-500" />
            <p className="text-3xl font-light leading-snug tracking-tight text-white">
              The finest properties across Albania and Greece, managed by
              trusted professionals.
            </p>
          </blockquote>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-10 flex flex-col items-center gap-3 lg:hidden">
            <div className="flex h-16 w-48 items-center justify-center overflow-hidden rounded-xl bg-black shadow-card-hover ring-1 ring-slate-900/10">
              <img
                src="/images/c21Everest.jpg"
                alt="C21 Everest"
                className="h-60 w-60 max-w-none flex-none"
              />
            </div>
          </div>

          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-semibold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500">
              Sign in to access your property dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-card p-6 shadow-soft sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter your username"
                  className="field h-11"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                    className="field h-11 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                  Select your operation
                </p>
                <div
                  className={`grid grid-cols-2 gap-3 rounded-2xl ${
                    countryError ? "ring-2 ring-red-400/60 ring-offset-4" : ""
                  }`}
                  role="group"
                  aria-invalid={!!countryError}
                >
                  {COUNTRY_OPTIONS.map(({ code, name, flag }) => {
                    const selected = country === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setCountry(code);
                          setCountryError("");
                        }}
                        aria-pressed={selected}
                        className={`relative flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-150 ${
                          selected
                            ? "border-brand-500 bg-brand-50 ring-4 ring-brand-500/15"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <img
                          src={flag}
                          alt={name}
                          className="h-6 w-8 shrink-0 rounded object-cover shadow-sm ring-1 ring-black/10"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold ${selected ? "text-slate-900" : "text-slate-700"}`}
                          >
                            {name}
                          </p>
                          <p className="text-xs text-slate-400">Operations</p>
                        </div>
                        {selected && (
                          <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900">
                            <Check className="h-3 w-3 text-white" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {countryError && (
                  <p
                    role="alert"
                    className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold">
                      !
                    </span>
                    {countryError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-medium text-white shadow-sm transition-all hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 active:scale-[0.99] disabled:bg-slate-300"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Access is restricted to authorized agents and administrators only.
          </p>
        </div>
      </div>
    </div>
  );
}
