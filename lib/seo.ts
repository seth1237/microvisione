import "server-only";

import type { Metadata } from "next";
import { catalogueHref, parseCatalogueQuery } from "@/lib/catalogue-query";
import { queryCatalogue } from "@/lib/api/products";
import type { CatalogueQuery } from "@/types";

export async function catalogueMetadata(options: {
  basePath: string;
  title: string;
  description: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  lockedCategory?: string;
  keywords?: string[];
}): Promise<Metadata> {
  const parsed = parseCatalogueQuery(await options.searchParams);
  const query: CatalogueQuery = options.lockedCategory
    ? { ...parsed, category: options.lockedCategory }
    : parsed;
  const linkQuery: CatalogueQuery = {
    ...query,
    category: options.lockedCategory ? undefined : query.category,
  };
  const result = await queryCatalogue(query);
  const filtered = Boolean(
    query.q ||
      query.brand ||
      query.line ||
      query.availability ||
      query.mode ||
      query.min ||
      query.max ||
      (query.category && !options.lockedCategory),
  );
  const page = result.page;
  const title = page > 1 ? `${options.title} — page ${page}` : options.title;
  const canonical =
    !filtered && page > 1 ? catalogueHref(options.basePath, linkQuery, { page }) : options.basePath;

  return {
    title,
    description: options.description,
    keywords: options.keywords,
    alternates: { canonical },
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description: options.description, url: canonical, type: "website" },
    twitter: { card: "summary", title, description: options.description },
    pagination: filtered
      ? undefined
      : {
          previous:
            page > 1
              ? catalogueHref(options.basePath, linkQuery, { page: page - 1 }, page - 1 <= 1 ? ["page"] : [])
              : null,
          next:
            page < result.pages
              ? catalogueHref(options.basePath, linkQuery, { page: page + 1 })
              : null,
        },
  };
}

export const utilityRobots: Metadata["robots"] = { index: false, follow: false };

/** Titles and descriptions mapped from 12-month Search Console queries. Metadata only. */
const RANKED_PRODUCT_SEO: Record<string, { title: string; description: string; keywords: string[] }> = {
  "chem-100": {
    title: "Chem 100 chemistry analyzer in Kenya",
    description:
      "Chem 100 clinical chemistry analyzer from Microvision Enterprises Ltd, laboratory equipment suppliers in Kenya. Request a quotation.",
    keywords: ["chem 100", "chem 100 new", "clinical chemistry analyzer Kenya"],
  },
  "chem-200": {
    title: "Gesan Chem 200 chemistry analyzer in Kenya",
    description:
      "Gesan Chem 200 (Chem 200) clinical chemistry analyzer in Kenya from Microvision Enterprises Ltd. Biochemistry analyzer quotation on request — no website price list.",
    keywords: [
      "chem 200",
      "chem200",
      "gesan chem 200",
      "biochemistry analyzer price in Kenya",
      "clinical chemistry analyzer machine",
      "fully automated chemistry analyzer",
    ],
  },
  "chem-300-plus": {
    title: "Chem 300 Plus chemistry analyzer in Kenya",
    description:
      "Chem 300 Plus clinical chemistry analyzer from Microvision Enterprises Ltd in Kenya. Request a quotation — specifications confirmed with the offer.",
    keywords: ["chem 300 plus", "gesan chem 300", "clinical chemistry analyzers"],
  },
  "chem-600": {
    title: "Gesan Chem 600 chemistry analyzer in Kenya",
    description:
      "Gesan Chem 600 clinical chemistry analyzer from Microvision Enterprises Ltd in Kenya. Request a written quote.",
    keywords: ["gesan chem 600", "chem 600", "clinical chemistry analyzers", "fully automated chemistry analyzer"],
  },
  "chem-400": {
    title: "Chem 400 chemistry analyzer in Kenya",
    description:
      "Chem 400 (chem400) clinical chemistry analyzer supplied by Microvision Enterprises Ltd in Kenya. Request a written quote.",
    keywords: ["chem 400", "chem400", "clinical chemistry analyzers", "clinical chemistry analysers"],
  },
  "piccolo-chem": {
    title: "PICCOLO CHEM analyzer in Kenya",
    description:
      "PICCOLO CHEM dry chemistry analyzer from Microvision Enterprises Ltd in Kenya. Clinical chemistry system — request a quotation.",
    keywords: [
      "piccolo chem",
      "piccolo chemistry analyzer",
      "dry chemistry analyzer",
      "dry chemistry analyzer price",
      "clinical chemistry analyzers",
    ],
  },
  "ams-sat450": {
    title: "AMS SAT 450 chemistry analyzer in Kenya",
    description:
      "AMS Alliance SAT 450 clinical chemistry analyzer listed by Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["ams sat 450", "sat 450 chemistry analyzer", "ams alliance sat450", "sat450"],
  },
  "ams-liasys": {
    title: "Liasys chemistry analyzer in Kenya",
    description:
      "AMS Liasys chemistry analyzer from Microvision Enterprises Ltd. Laboratory equipment suppliers in Nairobi, Kenya.",
    keywords: ["liasys", "liasys chemistry analyzer", "ams liasys", "ams chemistry"],
  },
  "spotchem-d-concept": {
    title: "Spotchem D-Concept dry chemistry analyzer in Kenya",
    description:
      "Spotchem D-Concept dry chemistry analyzer from Microvision Enterprises Ltd in Kenya. Configuration confirmed on quotation.",
    keywords: ["spotchem d-concept", "spotchem d concept", "dry chemistry analyzer", "dry chemistry analyzer price"],
  },
  "spotchem-ez": {
    title: "Spotchem EZ dry chemistry analyzer in Kenya",
    description:
      "Spotchem EZ dry chemistry analyzer supplied by Microvision Enterprises Ltd in Kenya. Request a quote.",
    keywords: ["spotchem ez", "spotchem", "dry chemistry analyser"],
  },
  "spotchem-el": {
    title: "Spotchem EL electrolyte analyzer in Kenya",
    description:
      "Spotchem EL electrolyte analyser from Microvision Enterprises Ltd in Kenya. Ask sales for a quotation.",
    keywords: ["spotchem el", "electrolyte analyzer", "electrolytes analyzer"],
  },
  hypocount: {
    title: "Hypocount blood glucose meter in Kenya",
    description:
      "Hypocount glucose and blood sugar machine from Microvision Enterprises Ltd in Kenya. Request a quotation for the meter and strips.",
    keywords: [
      "hypocount",
      "blood sugar machine",
      "blood sugar machine price in Kenya",
      "diabetes machine price in Kenya",
      "rbs machine price in Kenya",
    ],
  },
  "hb-meter": {
    title: "HB meter and haemoglobin machine in Kenya",
    description:
      "HB meter, HB machines and haemoglobin test machine from Microvision Enterprises Ltd in Kenya. Request current pricing on a quotation.",
    keywords: ["hb meter", "hb meters", "hb machines", "hb machine price in Kenya", "haemoglobin meter", "hemoglobin meter"],
  },
  "fastep-hb-meter": {
    title: "Fastep HB meter in Kenya",
    description:
      "Fastep haemoglobin meter from Microvision Enterprises Ltd, laboratory equipment suppliers in Kenya.",
    keywords: ["hb meter", "hemoglobin meter", "portable hb meter"],
  },
  "blood-sugar-machine": {
    title: "Blood sugar machine in Kenya",
    description:
      "Blood sugar machine and diabetes check machine from Microvision Enterprises Ltd in Kenya. Quote on request. Hypocount is listed separately.",
    keywords: [
      "hypocount",
      "blood sugar machine",
      "blood sugar machine price in Kenya",
      "sugar machine price",
      "diabetes machine price in Kenya",
      "rbs machine price in Kenya",
      "blood glucose machine",
    ],
  },
  "blood-glucose-meter-bioland": {
    title: "Bioland glucometer in Kenya",
    description:
      "Bioland glucometer and blood glucose monitor from Microvision Enterprises Ltd in Kenya. Request a quotation for the meter and Bioland strips.",
    keywords: [
      "bioland glucometer",
      "bioland strip",
      "bioland blood glucose monitor",
      "glucose meter",
      "glucose monitor",
      "blood glucose monitor for sale",
    ],
  },
  "mythic-18": {
    title: "Mythic 18 hematology analyzer in Kenya",
    description:
      "Mythic 18 hematology analyzer from Microvision Enterprises Ltd. Full haemogram equipment for laboratories in Kenya.",
    keywords: ["mythic 18", "mythic 18 hematology analyzer", "mythic hematology analyzer"],
  },
  "mythic-60": {
    title: "Mythic 60 hematology analyzer in Kenya",
    description:
      "Mythic 60 hematology analyzer supplied by Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["mythic 60", "mythic 60 hematology analyzer", "mythic hematology analyzer"],
  },
  "mythic-70": {
    title: "Mythic 70 hematology analyzer in Kenya",
    description:
      "Mythic 70 hematology analyzer from Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["mythic 70", "mythic 70 hematology analyzer", "mythic hematology analyzer"],
  },
  "mythic-3crp": {
    title: "Mythic 3CRP hematology analyzer in Kenya",
    description:
      "Mythic 3CRP hematology analyzer listed by Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["mythic 3crp", "mythic hematology analyzer", "hematology analyzers"],
  },
  "coag-4d": {
    title: "COAG 4D coagulometer in Kenya",
    description:
      "COAG 4D coagulation analyzer from Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["coag 4d", "coag", "coag machines", "coag analyzers", "coagulometer", "coagulation analyzer price"],
  },
  eaglenos: {
    title: "Eaglenos electrolyte analyzer in Kenya",
    description:
      "Eaglenos electrolyte analyzer from Microvision Enterprises Ltd, laboratory equipment suppliers in Kenya.",
    keywords: [
      "eaglenos",
      "eaglenos en102",
      "eaglenos creatinine",
      "eaglenos electrolyte analyzer",
      "electrolyte analyzer",
      "electrolyte test machine price",
    ],
  },
  "eagnos-blood-gas-analyzer": {
    title: "Eaglenos blood gas analyzer in Kenya",
    description:
      "Eaglenos blood gas analyzer from Microvision Enterprises Ltd in Kenya. Ask for a written quote.",
    keywords: ["eaglenos blood gas analyzer", "blood gas analyzer", "blood gas analyzer price"],
  },
  fluorecare: {
    title: "Fluorecare analyzer in Kenya",
    description:
      "Fluorecare immunofluorescence analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["fluorecare", "fluorocare", "fluorecare machine", "fluorecare analyzer"],
  },
  "iflash-1800": {
    title: "iFlash 1800 immunoassay analyzer in Kenya",
    description:
      "iFlash 1800 chemiluminescence immunoassay analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: [
      "iflash 1800",
      "yhlo iflash 1800 price",
      "iflash 1800 chemiluminescence immunoassay analyzer",
      "chemiluminescence analyzer",
      "fully automated chemiluminescence analyzer",
    ],
  },
  iflash1200: {
    title: "iFlash 1200 immunoassay analyzer in Kenya",
    description:
      "iFlash 1200 immunoassay analyzer supplied by Microvision Enterprises Ltd in Kenya.",
    keywords: ["iflash 1200", "iflash1200", "yhlo iflash 1200", "yhlo iflash 1200 price"],
  },
  "mx21i-microscope": {
    title: "Magnus MX21i microscope in Kenya",
    description:
      "Magnus MX21i laboratory microscope from Microvision Enterprises Ltd. Microscope dealers in Kenya — request a quotation.",
    keywords: ["magnus mx21i", "magnus microscope price", "microscope price in Kenya", "light microscope price in Kenya"],
  },
  "theia-microscope": {
    title: "Magnus Theia microscope in Kenya",
    description:
      "Magnus Theia microscope from Microvision Enterprises Ltd, laboratory equipment suppliers in Kenya.",
    keywords: ["magnus theia microscope", "magnus microscope", "microscope Kenya"],
  },
  "icon-magnus": {
    title: "Magnus Icon microscope in Kenya",
    description:
      "Magnus Icon microscope listed by Microvision Enterprises Ltd in Kenya.",
    keywords: ["magnus icon", "mikroskop magnus", "magnus microscope"],
  },
  "dus-60": {
    title: "DUS 60 ultrasound machine in Kenya",
    description:
      "DUS 60 ultrasound machine from Microvision Enterprises Ltd in Kenya. Probe options confirmed on quotation.",
    keywords: [
      "dus 60",
      "ultrasound machine price",
      "ultrasound machine for sale",
      "buy ultrasound machine",
      "ultrasound equipment for sale",
      "machine for ultrasound",
    ],
  },
  "edan-ax3": {
    title: "Edan ultrasound machine in Kenya",
    description:
      "Edan ultrasound systems from Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["edan ultrasound machine price", "ultrasound machine Kenya", "portable ultrasound machine price in Kenya"],
  },
  "aution-11": {
    title: "Aution 11 urine analyzer in Kenya",
    description:
      "Aution 11 urinalysis analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["aution", "aution 11", "aution eleven", "urine analyzer Kenya"],
  },
  "arkray-glucocard": {
    title: "Arkray Glucocard in Kenya",
    description:
      "Arkray Glucocard blood glucose meter from Microvision Enterprises Ltd in Kenya. Request a quotation.",
    keywords: ["glucocard", "arkray glucocard", "glucocard shine test strips"],
  },
  "coag-2d": {
    title: "COAG 2D coagulometer in Kenya",
    description:
      "COAG 2D coagulation analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["coag 2d", "coagulometer", "coagulation machine"],
  },
  "qlabs-3": {
    title: "Qlabs coagulation analyzer in Kenya",
    description:
      "Qlabs coagulation analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["qlabs", "qlabs q3", "qlabs fib", "qlabs 2000", "coagulation analyzers"],
  },
  "qlabs-3-pro": {
    title: "Qlabs Q3 Pro coagulation analyzer in Kenya",
    description:
      "Qlabs Q3 Pro coagulation analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["qlabs q3 pro", "qlabs", "coagulometer"],
  },
  "mythic-22al": {
    title: "Mythic 22 AL hematology analyzer in Kenya",
    description:
      "Mythic 22 AL analyzer from Microvision Enterprises Ltd in Kenya.",
    keywords: ["mythic 22 al", "mythic 22 hematology analyzer", "mythic hematology analyzer"],
  },
  "lia-labo": {
    title: "Laboratory centrifuge in Kenya",
    description:
      "Laboratory centrifuge from Microvision Enterprises Ltd, centrifuge suppliers in Kenya. Request a quotation.",
    keywords: ["centrifuge supplier", "centrifuge machine price in Kenya", "afi centrifuge", "laboratory centrifuges"],
  },
}

export function rankedProductCopy(product: { slug: string; name: string }, categoryName: string) {
  const ranked = RANKED_PRODUCT_SEO[product.slug]
  if (ranked) return ranked
  if (!categoryName) return null
  return {
    title: `${product.name}, ${categoryName} in Kenya`,
    description: `${product.name}. ${categoryName} from Microvision Enterprises Ltd, laboratory equipment suppliers in Kenya.`,
    keywords: [product.name, categoryName, "laboratory equipment suppliers in Kenya"],
  }
}

export function metaText(value: string, max = 158) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const word = cut.replace(/\s+\S*$/, "");
  return `${word || cut}…`;
}

export function keywordList(value: string | undefined) {
  const items = String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length ? items : undefined;
}
