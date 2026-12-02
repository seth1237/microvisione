import { Download } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { PageIntro } from "@/components/ui/page-intro";
import { getCompanyProfileDownload } from "@/lib/api/content";
import { liveCertifications } from "@/lib/api/certifications";

export const instant = false;

export const metadata = {
  title: "About Microvision Enterprises Limited",
  description:
    "Microvision Enterprises Limited (Microvision Enterprises Ltd) is a registered private company in Kenya, importing and supplying laboratory and medical equipment from Loipi Plaza, Industrial Area, Nairobi, since 2008.",
  keywords: [
    "Microvision Enterprises Limited",
    "overview of the company",
    "laboratory equipment suppliers in Kenya",
    "medical equipment companies in Kenya",
  ],
};

export default async function AboutPage() {
  const [certificates, profile] = await Promise.all([
    liveCertifications().catch(() => []),
    getCompanyProfileDownload(),
  ]);
  return (
    <Container className="py-8">
      <PageIntro title="About Microvision" />
      <Reveal>
      <div className="mt-8 max-w-3xl space-y-4 text-ink">
        <p>
          Microvision Enterprises Limited is a duly registered private company in Kenya since year 2008 with a key objective as importer and trader in medical equipment and related hospital supplies. We are stockists and distributors of mainly Laboratory and other categories of surgical and medical Equipment consumables. We procure quality and relevant equipment from reliable manufacturers worldwide.
        </p>
        <p>
          We are appointed sole agents for many reputable manufacturers in specialist fields. All our products come with after sales service and warranty. Deliveries are done on time and customer service offers timely advice in case of queries. Our clients include private clinics, medium and large hospitals. We also participate in public and private tenders. We are able to source products under short notice through our international network.
        </p>
        <h2 className="pt-4 text-2xl">Mission</h2>
        <p>
          Microvision Enterprises Limited exists to provide affordable high quality medical equipment to our clients coupled with excellent customer service and long term client relationship.
        </p>
        <h2 className="pt-4 text-2xl">Vision</h2>
        <p>
          We see ourselves as the preferred suppliers of hospital equipment in the East Africa region and beyond with a large clientele of very satisfied customers that we share mutual benefit in business and as partners.
        </p>
      </div>
      </Reveal>
      {profile ? (
        <section className="mt-10" aria-labelledby="company-profile">
          <h2 id="company-profile" className="text-2xl">Company profile</h2>
          <p className="mt-2 max-w-xl text-muted">Download the company profile PDF.</p>
          <a
            href={profile.href}
            download={profile.filename}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-deep"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download company profile
          </a>
        </section>
      ) : null}
      {certificates.length ? (
        <Reveal>
          <section className="mt-10" aria-labelledby="certs">
            <h2 id="certs" className="text-2xl">Certificates</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
                  <img src={certificate.imageUrl} alt="" className="mx-auto h-24 w-full object-contain" />
                  <p className="mt-3 font-semibold">{certificate.name}</p>
                  {certificate.purpose ? <p className="mt-1 text-sm text-muted">{certificate.purpose}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      ) : null}
    </Container>
  );
}
