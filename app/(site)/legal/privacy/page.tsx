import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/ui/page-intro";
import { site } from "@/lib/site";

export const metadata = {
  title: "Privacy",
  description: "How Microvision Enterprises Ltd handles enquiry details, in line with the Kenya Data Protection Act, 2019.",
};

export default function PrivacyPage() {
  return (
    <Container className="py-8">
      <PageIntro title="Privacy notice" lede="How we use the details you send on this website, in line with the Kenya Data Protection Act, 2019." />
      <div className="mt-8 max-w-3xl space-y-4 text-sm leading-6">
        <p>
          {site.name} is the organisation named on the enquiry forms. Privacy questions can be sent to {site.email} or raised on {site.phoneDisplay}.
        </p>
        <h2 className="pt-2 text-xl">What the forms ask for</h2>
        <p>
          Quote, contact, service and career forms ask for your name, organisation, role, Kenyan phone number, email, location and notes. Career applications may include a CV file.
        </p>
        <h2 className="pt-2 text-xl">Kenya Data Protection Act, 2019</h2>
        <p>
          Forms ask for consent before the details are used to respond to the request. Consent is for that purpose. You can withhold it, in which case the form will not submit. To ask for access, correction or deletion, call {site.phoneDisplay} and quote any reference number the site showed you.
        </p>
        <h2 className="pt-2 text-xl">What stays in this browser</h2>
        <p>
          The quote basket, wishlist, compare list and cookie choice can be stored in this browser. Submitted forms are sent to Microvision so we can reply. You can clear local storage in your browser settings.
        </p>
        <p>
          This site does not run advertising cookies and does not sell personal data. Enquiry records are kept so we can complete the request and meet our legal duties.
        </p>
      </div>
    </Container>
  );
}
