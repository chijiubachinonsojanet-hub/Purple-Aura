import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, CircleMinus, Database, KeyRound, MailCheck, ShieldCheck, Terminal } from "lucide-react";
import type { SystemStatus } from "~/components/admin/api";
import { useAdmin } from "~/components/admin/context";
import { AdminPageHeader, ErrorNotice, LoadingBlock, Panel } from "~/components/admin/ui";
import { cn } from "~/lib/cn";

type State = "ok" | "warn" | "off";

function uptime(sec: number) {
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

export default function AdminSystem() {
  const { status, loadError } = useAdmin();
  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Settings"
        title="System"
        description="Health of the contact form, email delivery and the admin itself. Secret values are never shown here."
      />
      {loadError && !status && <ErrorNotice message={loadError} />}
      {!status ? <LoadingBlock label="Checking configuration…" /> : <SystemDetails s={status} />}
    </div>
  );
}

function SystemDetails({ s }: { s: SystemStatus }) {
  const b = s.brevo;
  const brevoReady = b.apiKey && b.senderEmail && !!b.recipient;
  const overall: { state: State; title: string; body: string } = b.dryRun
    ? { state: "warn", title: "Dry run: enquiries are not emailed", body: "Submissions are accepted and saved in the admin, but nothing is sent through Brevo. Set CONTACT_DRY_RUN=false before launch." }
    : brevoReady
      ? { state: "ok", title: "Email delivery is set up", body: "Each enquiry is saved here and emailed to you through Brevo, with Reply-To set to the visitor." }
      : { state: "warn", title: "Email delivery is not set up", body: "Enquiries are saved in the admin only. Add the Brevo settings below to receive them by email too." };

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border p-6 md:p-7",
          overall.state === "ok" ? "border-success/25 bg-success/5" : "border-gold-300 bg-gold-200/40",
        )}
      >
        <div className="flex items-start gap-4">
          <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", overall.state === "ok" ? "bg-success/10 text-success" : "bg-gold-200 text-gold-700")}>
            {overall.state === "ok" ? <MailCheck aria-hidden className="size-5" /> : <CircleAlert aria-hidden className="size-5" />}
          </span>
          <div>
            <h2 className="text-display-4">{overall.title}</h2>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-700">{overall.body}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={<span className="flex items-center gap-2"><MailCheck aria-hidden className="size-4 text-aura-600" /> Email delivery (Brevo)</span>} bodyClassName="p-0 md:p-0">
          <Rows>
            <Row label="API key" env="BREVO_API_KEY" state={b.apiKey ? "ok" : "warn"} value={b.apiKey ? "Set" : "Missing"} />
            <Row label="Sender address" env="BREVO_SENDER_EMAIL" state={b.senderEmail ? "ok" : "warn"} value={b.senderEmail ? "Set" : "Missing"} />
            <Row label="Enquiries sent to" env="CONTACT_TO_EMAIL" state={b.recipient ? "ok" : "warn"} value={b.recipient || "Missing"} />
            <Row label="Contact list" env="BREVO_LIST_ID" state={b.listId ? "ok" : "off"} value={b.listId ? `List #${b.listId}` : "Not used"} />
            <Row label="Contact attributes" env="BREVO_CONTACT_ATTRIBUTES" state={b.attributeMapping ? "ok" : "off"} value={b.attributeMapping ? "Mapped" : "Name only"} />
            <Row label="Acknowledgement to visitor" env="CONTACT_SEND_CONFIRMATION" state={b.sendConfirmation ? "ok" : "off"} value={b.sendConfirmation ? "On" : "Off"} />
            <Row label="Dry run" env="CONTACT_DRY_RUN" state={b.dryRun ? "warn" : "ok"} value={b.dryRun ? "On" : "Off"} />
          </Rows>
        </Panel>

        <div className="space-y-6">
          <Panel title={<span className="flex items-center gap-2"><ShieldCheck aria-hidden className="size-4 text-aura-600" /> Admin security</span>} bodyClassName="p-0 md:p-0">
            <Rows>
              <Row label="Admin password" env="ADMIN_PASSWORD" state="ok" value="Set" />
              <Row label="Sessions survive restarts" env="ADMIN_SESSION_SECRET" state={s.security.sessionSecretPersistent ? "ok" : "off"}
                value={s.security.sessionSecretPersistent ? "Yes" : "No, sign in again after a restart"} />
              <Row label="Allowed origins" env="ALLOWED_ORIGINS" state="ok" value={s.security.allowedOrigins ? `${s.security.allowedOrigins} configured` : "Same host only"} />
              <Row label="Behind a proxy" env="TRUST_PROXY" state={s.security.trustProxy ? "ok" : "off"} value={s.security.trustProxy ? "Yes" : "No"} />
            </Rows>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><Database aria-hidden className="size-4 text-aura-600" /> Storage and runtime</span>} bodyClassName="p-0 md:p-0">
            <Rows>
              <Row label="Enquiries stored" state="ok" value={String(s.storage.enquiries)} />
              <Row label="Data file" state="ok" value={<code className="text-xs break-all">{s.storage.path}</code>} />
              <Row label="Node.js" state="ok" value={s.runtime.node} />
              <Row label="API uptime" state="ok" value={uptime(s.runtime.uptimeSec)} />
            </Rows>
          </Panel>
        </div>
      </div>

      <Panel title={<span className="flex items-center gap-2"><Terminal aria-hidden className="size-4 text-aura-600" /> Changing a setting</span>}>
        <ol className="grid gap-4 text-sm text-ink-700 md:grid-cols-3">
          {[
            <>Open <Code>.env</Code> on the server (start from <Code>.env.example</Code>).</>,
            <>Change the value named next to the setting above. Keep keys and passwords out of chat and email.</>,
            <>Apply it with <Code>docker compose up -d</Code>, then refresh this page.</>,
          ].map((text, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-aura-700 text-xs font-semibold text-ivory-50">{i + 1}</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">{children}</code>
);

const Rows = ({ children }: { children: ReactNode }) => <dl className="divide-y divide-line">{children}</dl>;

function Row({ label, env, state, value }: { label: string; env?: string; state: State; value: ReactNode }) {
  const Icon = state === "ok" ? CircleCheck : state === "warn" ? CircleAlert : CircleMinus;
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 md:px-6">
      <Icon aria-hidden className={cn("size-4 shrink-0", state === "ok" ? "text-success" : state === "warn" ? "text-gold-700" : "text-ink-300")} />
      <dt className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-ink-900">{label}</span>
        {env && <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[0.6875rem] text-ink-500"><KeyRound aria-hidden className="size-3" />{env}</span>}
      </dt>
      <dd className={cn("max-w-[55%] text-right text-[0.8125rem]", state === "warn" ? "font-semibold text-gold-700" : "text-ink-700")}>{value}</dd>
    </div>
  );
}
