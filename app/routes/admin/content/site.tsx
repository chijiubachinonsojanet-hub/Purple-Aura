import { defaultSite } from "~/config/site";
import { FormSection, TextArea, TextInput, useContentEditor, withSite } from "~/components/admin/content-editor";
import { siteFields, type SiteFields } from "~/lib/content-overrides";
import type { SocialKey } from "~/config/site";

const SOCIAL_LABELS: Record<SocialKey, string> = {
  linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", x: "X (Twitter)", github: "GitHub",
};

export default function EditSite() {
  const { effective, update } = useContentEditor();
  const f = siteFields(effective.site);
  const base = siteFields(defaultSite);
  const set = (patch: Partial<SiteFields>) => update((o) => withSite(o, { ...f, ...patch }));
  const changed = (k: Exclude<keyof SiteFields, "social">) => f[k] !== base[k];

  return (
    <div className="rounded-lg border border-line bg-ivory-50 p-5 shadow-hairline md:p-8">
      <FormSection title="Brand" description="Used across the site, in search results and when links are shared.">
        <TextInput label="Tagline" value={f.tagline} onChange={(v) => set({ tagline: v })} maxLength={120} changed={changed("tagline")} />
        <TextArea label="Site description" value={f.description} onChange={(v) => set({ description: v })} rows={3} maxLength={400}
          hint="One or two sentences. Shown in Google results for the home page." changed={changed("description")} />
      </FormSection>

      <FormSection title="Contact details" description="Email is shown on the Contact page and footer; phone and location in the footer. Leave a field empty to hide it.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Email" type="email" value={f.email} onChange={(v) => set({ email: v })} changed={changed("email")} />
          <TextInput label="Phone" type="tel" value={f.phone} onChange={(v) => set({ phone: v })} placeholder="+234 800 000 0000"
            hint="International format." changed={changed("phone")} />
        </div>
        <TextInput label="Location" value={f.location} onChange={(v) => set({ location: v })} placeholder="Lagos, Nigeria" changed={changed("location")} />
        <TextInput label="Discovery call booking link" type="url" value={f.discoveryCallUrl} onChange={(v) => set({ discoveryCallUrl: v })}
          placeholder="https://calendly.com/…" hint="Calendly, Cal.com or similar. Saved for later: no page shows a booking button yet." changed={changed("discoveryCallUrl")} />
      </FormSection>

      <FormSection title="Founder" description="Shown with the portrait on the home page and the Contact page.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Name" value={f.founderName} onChange={(v) => set({ founderName: v })} changed={changed("founderName")} />
          <TextInput label="Role" value={f.founderRole} onChange={(v) => set({ founderRole: v })} placeholder="Founder" changed={changed("founderRole")} />
        </div>
      </FormSection>

      <FormSection title="Social profiles" description="Full profile addresses. Empty ones are hidden.">
        <div className="grid gap-5 sm:grid-cols-2">
          {(Object.keys(SOCIAL_LABELS) as SocialKey[]).map((k) => (
            <TextInput key={k} label={SOCIAL_LABELS[k]} type="url" value={f.social[k]} placeholder="https://…"
              onChange={(v) => set({ social: { ...f.social, [k]: v } })} changed={f.social[k] !== base.social[k]} />
          ))}
        </div>
      </FormSection>

      <FormSection title="Search and sharing" description="Needed before launch for correct links and previews.">
        <TextInput label="Website address" type="url" value={f.url} onChange={(v) => set({ url: v })} placeholder="https://purpleaura.com"
          hint="The live domain. Used for canonical links and social previews." changed={changed("url")} />
        <TextInput label="Social share image" value={f.ogImage} onChange={(v) => set({ ogImage: v })} placeholder="/images/brand/share.png"
          hint="A 1200 × 630 image already on the site (a path starting with /) or a full https:// address." changed={changed("ogImage")} />
      </FormSection>
    </div>
  );
}
