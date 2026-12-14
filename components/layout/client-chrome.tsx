"use client";

import { Suspense } from "react";
import { Toaster } from "sonner";
import { CompareTray } from "@/components/layout/compare-tray";
import { ConsentBanner } from "@/components/layout/consent-banner";
import { SurveyInvite } from "@/components/layout/survey-invite";
import { MobileDock } from "@/components/layout/mobile-dock";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { SiteTracker } from "@/components/analytics/site-tracker";
import { StoreHydrator } from "@/store/hydrate";

export function ClientChrome() {
  return (
    <>
      <StoreHydrator />
      <SiteTracker />
      <Suspense fallback={null}>
        <MobileDock />
      </Suspense>
      <WhatsAppButton />
      <CompareTray />
      <ConsentBanner />
      <Suspense fallback={null}>
        <SurveyInvite />
      </Suspense>
      <Toaster position="top-center" />
    </>
  );
}
