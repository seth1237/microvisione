"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const KEY = "mv-survey-invite-2026";
const SURVEY_PATH = "/endyearsurvey";

export function SurveyInvite() {
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname === SURVEY_PATH || pathname.startsWith(`${SURVEY_PATH}/`)) {
      setVisible(false);
      return;
    }
    const id = window.setTimeout(() => {
      try {
        setVisible(window.localStorage.getItem(KEY) !== "dismissed");
      } catch {
        setVisible(true);
      }
    }, 700);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [visible]);

  function persistDismiss() {
    try {
      window.localStorage.setItem(KEY, "dismissed");
    } catch {
      /* ignore */
    }
  }

  function dismiss() {
    persistDismiss();
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Dismiss survey invitation"
        onClick={dismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="survey-invite-title"
        className="relative w-full max-w-sm rounded-md border border-line bg-surface p-5 shadow-pop"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-paper-deep hover:text-ink"
          aria-label="Close"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <h2 id="survey-invite-title" className="pr-8 text-lg font-semibold tracking-tight text-ink">
          Take a minute to review our services
        </h2>
        <p className="mt-2 text-sm text-muted">
          Tell us how equipment supply, installation and after-sales support went this year. It takes about two minutes.
        </p>
        <Link
          href={SURVEY_PATH}
          className={cn(buttonVariants({ size: "md" }), "mt-4 w-full")}
          onClick={persistDismiss}
        >
          Review our services
        </Link>
      </div>
    </div>
  );
}
