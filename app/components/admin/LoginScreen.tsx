import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff, Inbox, LayoutGrid, LockKeyhole, ServerCog, TriangleAlert } from "lucide-react";
import { adminApi, ApiError } from "./api";
import { AdminButton } from "./ui";

const FEATURES = [
  { icon: Inbox, text: "Track enquiries from first message to reply" },
  { icon: LayoutGrid, text: "See what the website shows, and what is still missing" },
  { icon: ServerCog, text: "Check that email delivery is set up and working" },
];

/** Branded split layout shared by sign-in, setup and loading states. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-ivory-100 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-aura-950 px-14 py-12 text-ivory-50 lg:flex lg:flex-col">
        <span aria-hidden className="pointer-events-none absolute -top-40 -left-24 size-[34rem] rounded-full bg-aura-600/45 blur-[120px]" />
        <span aria-hidden className="pointer-events-none absolute -right-32 -bottom-48 size-[30rem] rounded-full bg-gold-500/15 blur-[120px]" />
        <BrandMark />
        <div className="relative mt-auto max-w-md">
          <p className="flex items-center gap-3 text-eyebrow font-semibold text-gold-300 uppercase">
            <span aria-hidden className="h-px w-8 bg-gold-400" />
            Studio admin
          </p>
          <h1 className="mt-6 text-display-2 text-ivory-50">
            Every enquiry, <em className="text-gold-200">in one place.</em>
          </h1>
          <ul className="mt-10 space-y-4 text-[0.9375rem] text-aura-200">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line-dark text-gold-300">
                  <Icon aria-hidden className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-16 text-xs text-aura-300">Digital Solutions. Smarter Business Operations.</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-12 lg:hidden"><BrandMark dark /></div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function BrandMark({ dark = false, sub = "Admin", compact = false }: { dark?: boolean; sub?: string; compact?: boolean }) {
  const size = compact ? "text-[1.0625rem] tracking-[0.12em]" : "text-[1.3rem] tracking-[0.14em]";
  return (
    <div className={`relative flex items-baseline ${compact ? "gap-1.5" : "gap-2"}`}>
      <span className={`font-display ${size} leading-none uppercase ${dark ? "text-aura-800" : "text-ivory-50"}`}>Purple</span>
      <span className={`font-display ${size} leading-none uppercase italic ${dark ? "text-gold-500" : "text-gold-300"}`}>Aura</span>
      {sub && (
        <span className={`${compact ? "ml-1" : "ml-2"} rounded-full border px-2 py-0.5 text-[0.625rem] font-semibold tracking-[0.16em] uppercase ${dark ? "border-line text-ink-500" : "border-line-dark text-aura-300"}`}>
          {sub}
        </span>
      )}
    </div>
  );
}

export function LoginScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password) return setError("Please enter the admin password.");
    setBusy(true);
    setError("");
    try {
      await adminApi.login(password);
      setPassword("");
      onSignedIn();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <span className="grid size-11 place-items-center rounded-full bg-aura-100 text-aura-700">
        <LockKeyhole aria-hidden className="size-5" />
      </span>
      <h2 className="mt-6 text-display-4">Sign in to the admin</h2>
      <p className="mt-2 text-sm text-ink-500">Enter the admin password to continue.</p>

      <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-password" className="text-sm font-semibold text-ink-700">Password</label>
          <div className="relative">
            <input
              id="admin-password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? "admin-password-error" : undefined}
              className="w-full rounded-md border border-line bg-ivory-50 py-3 pr-12 pl-4 text-[0.9375rem] text-ink-900 transition-[border-color,box-shadow] duration-200 hover:border-aura-200 focus:border-aura-500 focus:ring-4 focus:ring-aura-100 focus:outline-none aria-invalid:border-error"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-md text-ink-500 hover:text-aura-700"
            >
              {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
            </button>
          </div>
          {error && (
            <p id="admin-password-error" role="alert" className="flex items-center gap-1.5 text-xs font-medium text-error">
              <TriangleAlert aria-hidden className="size-3.5" /> {error}
            </p>
          )}
        </div>
        <AdminButton type="submit" variant="primary" loading={busy} className="h-12 w-full rounded-full text-[0.9375rem]">
          Sign in {!busy && <ArrowRight aria-hidden className="size-4" />}
        </AdminButton>
      </form>
      <p className="mt-10 text-xs text-ink-500">
        <a href="/" className="font-semibold text-aura-700 hover:text-aura-900">← Back to the website</a>
      </p>
    </AuthLayout>
  );
}

export function SetupScreen() {
  return (
    <AuthLayout>
      <span className="grid size-11 place-items-center rounded-full bg-gold-200 text-gold-700">
        <ServerCog aria-hidden className="size-5" />
      </span>
      <h2 className="mt-6 text-display-4">The admin is not set up yet</h2>
      <p className="mt-3 text-sm text-ink-500">
        Add an admin password to the server environment, then restart the API.
      </p>
      <ol className="mt-8 space-y-4 text-sm text-ink-700">
        <li className="flex gap-3"><Step n={1} /> <span>Open <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">.env</code> (copy <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">.env.example</code> if it does not exist).</span></li>
        <li className="flex gap-3"><Step n={2} /> <span>Set <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">ADMIN_PASSWORD</code> to a long, unique password.</span></li>
        <li className="flex gap-3"><Step n={3} /> <span>Run <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">docker compose up -d</code> and reload this page.</span></li>
      </ol>
    </AuthLayout>
  );
}

const Step = ({ n }: { n: number }) => (
  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-aura-700 text-xs font-semibold text-ivory-50">{n}</span>
);
