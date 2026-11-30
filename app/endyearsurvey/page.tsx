import { Suspense } from "react";
import { EndyearSurvey } from "@/components/survey/endyear-survey";

export const instant = false;

export const metadata = {
  title: "Customer Experience Survey 2026",
  description: "Help Microvision improve equipment purchases, installation, and after-sales service. Takes about 2 minutes.",
  robots: { index: true, follow: true },
};

export default function EndyearSurveyPage() {
  return (
    <main id="main">
      <Suspense fallback={<article className="survey-sheet" />}>
        <EndyearSurvey />
      </Suspense>
    </main>
  );
}
