import type { Route } from "./+types/contact";
import { site } from "~/config/site";
import { pageMeta } from "~/lib/seo";
import { PageHeader } from "~/components/ui/PageHeader";
import { PlannedSection } from "~/components/ui/PlannedSection";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Contact Us",
    path: "/contact",
    description: `Contact ${site.name} or book a discovery call to discuss your project.`,
  });

/**
 * CONTACT — structure
 *  1. Page header
 *  2. Two columns: enquiry form (left) + direct contact details (right)  (planned)
 *  3. Book a discovery call (#book): embedded scheduler                   (planned)
 *  4. What happens next: three-step reassurance                          (planned)
 */
export default function Contact() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us about your project."
        intro="Send an enquiry or book a discovery call. We’ll respond with clear next steps."
      />

      <div className="py-10">
        <PlannedSection
          name="Enquiry form + contact details"
          purpose="Qualifying enquiry form: name, email, company, service of interest, budget range, timeline, project description. Validation, spam protection, success and error states. Contact details and social links sit beside it."
          components={["TextField", "SelectField", "TextAreaField", "Button", "site.contact"]}
          needs={[
            "Where enquiries should be delivered (email inbox, CRM, form service)",
            "Budget ranges to offer",
            "Business email / phone",
          ]}
        />
        <div id="book">
          <PlannedSection
            name="Book a discovery call"
            purpose="Embedded scheduling widget so prospects can book directly, with a short note on what the call covers and how long it lasts."
            components={["Section tone=lavender", "SectionHeading", "Booking embed (to build)"]}
            needs={["Booking tool and link (Calendly, Cal.com, Microsoft Bookings…)", "Call length and agenda"]}
          />
        </div>
        <PlannedSection
          name="What happens next"
          purpose="Three short steps (we reply → discovery call → proposal) to set expectations and build trust."
          components={["Card", "Eyebrow"]}
          needs={["Your typical response time"]}
        />
      </div>
    </>
  );
}
