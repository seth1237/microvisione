import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { JsonLd } from "@/components/seo/json-ld";
import { socialProfileUrls } from "@/lib/platform/socials";
import { site } from "@/lib/site";
import { palette, tokenCss } from "@/styles/tokens";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Medical and laboratory equipment in Kenya",
    template: "%s | Microvision Enterprises Ltd",
  },
  description: site.positioning,
  keywords: [
    "Microvision Enterprises",
    "Microvision Enterprises Ltd",
    "Microvision Enterprises Limited",
    "laboratory equipment suppliers in Kenya",
    "medical equipment suppliers in Kenya",
    "lab equipment suppliers in Nairobi",
    "diagnostic equipment Kenya",
  ],
  applicationName: site.shortName,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    description: site.positioning,
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/favicon.png", type: "image/png" }],
  },
};

function ApiHints() {
  return (
    <>
      <link rel="preconnect" href="https://micro.codewithseth.co.ke" />
      <link rel="dns-prefetch" href="https://micro.codewithseth.co.ke" />
    </>
  );
}

export const viewport: Viewport = {
  themeColor: palette.brandBlue,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ApiHints />
        <style href="microvision-tokens" precedence="default">
          {tokenCss}
        </style>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": ["Organization", "MedicalBusiness"],
            name: site.name,
            legalName: "Microvision Enterprises Limited",
            alternateName: [
              "Microvision",
              "Microvision Enterprises",
              "Microvision Enterprises Limited",
              "Micro Vision Enterprises",
              "Micro Vision Enterprises Ltd",
              "Microvisione",
              "Microvison",
            ],
            url: site.url,
            telephone: site.phoneTel,
            email: site.email,
            sameAs: socialProfileUrls(),
            description: site.positioning,
            areaServed: "KE",
            address: {
              "@type": "PostalAddress",
              streetAddress: "Loipi Plaza, Lunga Lunga Road",
              addressLocality: "Nairobi",
              addressRegion: "Nairobi",
              addressCountry: "KE",
            },
            openingHoursSpecification: [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                opens: "08:00",
                closes: "17:00",
              },
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: "Saturday",
                opens: "08:00",
                closes: "13:00",
              },
            ],
          }}
        />
      </body>
    </html>
  );
}
