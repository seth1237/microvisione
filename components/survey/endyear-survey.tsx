"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  COMPLETION_OPTIONS,
  DELIVERY_TIME_LABELS,
  DELIVERY_TIME_OPTIONS,
  GOODS_CONDITION_LABELS,
  GOODS_CONDITION_OPTIONS,
  INTERACTION_LABELS,
  INTERACTION_TYPES,
  RATINGS,
  RESOLUTION_OPTIONS,
  type CompletionOption,
  type DeliveryTimeOption,
  type GoodsConditionOption,
  type InteractionType,
  type Rating,
  type ResolutionOption,
} from "@/lib/platform/endyear-survey";

const STAR_RATINGS = RATINGS.filter((rating): rating is Exclude<Rating, "not_applicable"> => rating !== "not_applicable");
const SESSION_KEY = "mv-endyear-survey-session";

function surveySessionId(reset = false) {
  try {
    if (!reset) {
      const current = window.sessionStorage.getItem(SESSION_KEY);
      if (current) return current;
    }
    const next = window.crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return "";
  }
}

function pingSurveyProgress(input: { screen: string; step: number; isTest: boolean; completed?: boolean }) {
  const sessionId = surveySessionId();
  if (!sessionId) return;
  void fetch("/api/endyear-survey/progress", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId, ...input }),
    keepalive: true,
  }).catch(() => undefined);
}

type Answers = {
  interactionTypes: InteractionType[];
  equipmentReference: string;
  overallRating: Rating | "";
  purchase_process: Rating | "";
  purchase_information: Rating | "";
  purchase_delivery: Rating | "";
  installation_process: Rating | "";
  installation_explanation: Rating | "";
  installation_completed: CompletionOption | "";
  maintenance_response_time: Rating | "";
  maintenance_handling: Rating | "";
  maintenance_resolved: ResolutionOption | "";
  other_improve: string;
  comment: string;
  wouldRefer: "" | "yes" | "no";
  clientName: string;
  deliveryOnTime: DeliveryTimeOption | "";
  goodsCondition: GoodsConditionOption | "";
};

type Screen =
  | { id: "welcome"; title: string; optional?: boolean }
  | { id: "interaction"; title: string; optional?: boolean }
  | { id: "client"; title: string; optional?: boolean }
  | { id: "context"; title: string; optional: true }
  | { id: "ontime"; title: string; optional?: boolean }
  | { id: "condition"; title: string; optional?: boolean }
  | { id: "overall"; title: string; optional?: boolean }
  | { id: "rating"; title: string; field: keyof Answers; optional?: boolean }
  | { id: "completed"; title: string; optional?: boolean }
  | { id: "resolved"; title: string; optional?: boolean }
  | { id: "comment"; title: string; optional: true }
  | { id: "refer"; title: string; optional?: boolean };

const emptyAnswers = (equipmentReference: string): Answers => ({
  interactionTypes: [],
  equipmentReference,
  overallRating: "",
  purchase_process: "",
  purchase_information: "",
  purchase_delivery: "",
  installation_process: "",
  installation_explanation: "",
  installation_completed: "",
  maintenance_response_time: "",
  maintenance_handling: "",
  maintenance_resolved: "",
  other_improve: "",
  comment: "",
  wouldRefer: "",
  clientName: "",
  deliveryOnTime: "",
  goodsCondition: "",
});

function buildScreens(answers: Answers, skipContext: boolean): Screen[] {
  const screens: Screen[] = [
    { id: "welcome", title: "Customer Experience Survey 2026" },
    { id: "interaction", title: "This response is based on:" },
    { id: "client", title: "Name of client" },
  ];
  if (!skipContext) {
    screens.push({ id: "context", title: "Which equipment or service does this feedback concern?", optional: true });
  }
  screens.push({ id: "overall", title: "Overall, how satisfied were you with this experience?" });
  if (answers.interactionTypes.includes("purchase")) {
    screens.push(
      { id: "rating", title: "How satisfied were you with the purchasing process?", field: "purchase_process" },
      { id: "rating", title: "How satisfied were you with the information provided about the equipment?", field: "purchase_information" },
      { id: "rating", title: "How satisfied were you with delivery?", field: "purchase_delivery" },
      { id: "ontime", title: "Were deliveries on time?" },
      { id: "condition", title: "In what condition were the goods received?" },
    );
  }
  if (answers.interactionTypes.includes("installation")) {
    screens.push(
      { id: "rating", title: "How satisfied were you with the installation process?", field: "installation_process" },
      { id: "rating", title: "How satisfied were you with the explanation of how to use the equipment?", field: "installation_explanation" },
      { id: "completed", title: "Was the installation completed?" },
    );
  }
  if (answers.interactionTypes.includes("maintenance")) {
    screens.push(
      { id: "rating", title: "How satisfied were you with the response time?", field: "maintenance_response_time" },
      { id: "rating", title: "How satisfied were you with the handling of the service request?", field: "maintenance_handling" },
      { id: "resolved", title: "Was the issue resolved?" },
    );
  }
  screens.push(
    { id: "comment", title: "What is the one thing we could improve?", optional: true },
    { id: "refer", title: "Would you refer us to a client?" },
  );
  return screens;
}

const choiceClass =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-surface px-4 py-3 text-left text-[0.95rem] has-[:checked]:border-brand has-[:checked]:bg-brand-soft";
const controlClass = "mt-1 h-12 w-full rounded-md border border-line bg-surface px-3 text-base";
const buttonClass = "inline-flex h-12 min-w-28 items-center justify-center rounded-md px-5 text-[0.95rem] font-semibold";

export function EndyearSurvey() {
  const params = useSearchParams();
  const isTest = params.get("test") === "1";
  const equipmentReference = (params.get("ref") || "").trim();
  const skipContext = Boolean(equipmentReference);
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Answers>(() => emptyAnswers(equipmentReference));
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const screens = useMemo(() => buildScreens(answers, skipContext), [answers, skipContext]);
  const screen = screens[Math.min(index, screens.length - 1)];
  const questionNumber = screen.id === "welcome" ? 0 : index;
  const questionTotal = Math.max(1, screens.length - 1);

  useEffect(() => {
    if (!ready || done || !screen) return;
    pingSurveyProgress({ screen: screen.id, step: index, isTest });
  }, [ready, done, screen, index, isTest]);

  function patch(next: Partial<Answers>) {
    setAnswers((current) => ({ ...current, ...next }));
    setError("");
  }

  function currentValue(): string {
    if (!screen) return "";
    if (screen.id === "interaction") {
      if (!answers.interactionTypes.length) return "";
      if (answers.interactionTypes.includes("other") && !answers.other_improve.trim()) return "";
      return "ok";
    }
    if (screen.id === "client") return answers.clientName.trim();
    if (screen.id === "context") return answers.equipmentReference;
    if (screen.id === "ontime") return answers.deliveryOnTime;
    if (screen.id === "condition") return answers.goodsCondition;
    if (screen.id === "overall") return answers.overallRating;
    if (screen.id === "rating") return String(answers[screen.field] || "");
    if (screen.id === "completed") return answers.installation_completed;
    if (screen.id === "resolved") return answers.maintenance_resolved;
    if (screen.id === "comment") return answers.comment;
    if (screen.id === "refer") return answers.wouldRefer;
    return "ok";
  }

  function goBack() {
    setError("");
    setDir("back");
    setIndex((value) => Math.max(0, value - 1));
  }

  async function goNext() {
    if (!screen) return;
    if (screen.id === "welcome") {
      setDir("fwd");
      setIndex(1);
      return;
    }
    if (screen.id === "interaction") {
      if (!answers.interactionTypes.length) {
        setError("Select at least one option.");
        return;
      }
      if (answers.interactionTypes.includes("other") && !answers.other_improve.trim()) {
        setError("Describe what this response is based on.");
        return;
      }
    }
    if (screen.id === "client" && !answers.clientName.trim()) {
      setError("Enter the name of the client.");
      return;
    }
    const optional = "optional" in screen && screen.optional;
    if (!optional && !currentValue()) {
      setError(screen.id === "overall" || screen.id === "rating" ? "Choose a rating to continue." : "Select an option to continue.");
      return;
    }
    if (index < screens.length - 1) {
      setDir("fwd");
      setIndex(index + 1);
      return;
    }
    setBusy(true);
    setError("");
    const response = await fetch("/api/endyear-survey", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        interactionType: answers.interactionTypes[0],
        interactionTypes: answers.interactionTypes,
        equipmentReference: answers.equipmentReference,
        overallRating: answers.overallRating,
        branchAnswers: {
          purchase_process: answers.purchase_process || undefined,
          purchase_information: answers.purchase_information || undefined,
          purchase_delivery: answers.purchase_delivery || undefined,
          installation_process: answers.installation_process || undefined,
          installation_explanation: answers.installation_explanation || undefined,
          installation_completed: answers.installation_completed || undefined,
          maintenance_response_time: answers.maintenance_response_time || undefined,
          maintenance_handling: answers.maintenance_handling || undefined,
          maintenance_resolved: answers.maintenance_resolved || undefined,
          other_improve: answers.other_improve || undefined,
          would_refer: answers.wouldRefer || undefined,
          client_name: answers.clientName || undefined,
          delivery_on_time: answers.deliveryOnTime || undefined,
          goods_condition: answers.goodsCondition || undefined,
          interaction_types: answers.interactionTypes,
        },
        comment: answers.comment,
        followUpConsent: false,
        isTest,
        sessionId: surveySessionId(),
      }),
    }).catch(() => null);
    const payload = await response?.json().catch(() => ({})) as { message?: string };
    setBusy(false);
    if (!response?.ok) {
      const message = payload.message || "";
      setError(!message || /not found|<!doctype/i.test(message) ? "Could not send the survey. Try again." : message);
      return;
    }
    pingSurveyProgress({ screen: "submitted", step: 7, isTest, completed: true });
    setDone(true);
  }

  function toggleInteraction(value: InteractionType) {
    const selected = answers.interactionTypes.includes(value);
    const interactionTypes = selected
      ? answers.interactionTypes.filter((type) => type !== value)
      : INTERACTION_TYPES.filter((type) => type === value || answers.interactionTypes.includes(type));
    const next: Partial<Answers> = { interactionTypes };
    if (selected && value === "purchase") {
      next.purchase_process = "";
      next.purchase_information = "";
      next.purchase_delivery = "";
      next.deliveryOnTime = "";
      next.goodsCondition = "";
    }
    if (selected && value === "installation") {
      next.installation_process = "";
      next.installation_explanation = "";
      next.installation_completed = "";
    }
    if (selected && value === "maintenance") {
      next.maintenance_response_time = "";
      next.maintenance_handling = "";
      next.maintenance_resolved = "";
    }
    if (selected && value === "other") next.other_improve = "";
    patch(next);
  }

  if (!ready) {
    return <article className="survey-sheet" aria-busy="true" />;
  }

  if (done) {
    return (
      <article className="survey-sheet">
        <img src="/logo.png" alt="Microvision Enterprises Ltd" />
        <ThanksMessage />
      </article>
    );
  }

  const ratingValue = screen.id === "overall"
    ? answers.overallRating
    : screen.id === "rating"
      ? String(answers[screen.field] || "")
      : "";

  return (
    <article className="survey-sheet">
      <header className="flex items-center justify-between gap-3">
        <img src="/logo.png" alt="Microvision Enterprises Ltd" />
        {screen.id === "welcome" ? null : (
          <p className="text-sm text-muted" aria-live="polite">{questionNumber} / {questionTotal}</p>
        )}
      </header>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-paper-deep" aria-hidden="true">
        <div className="h-full bg-brand" style={{ width: `${Math.round((index / Math.max(1, screens.length - 1)) * 100)}%` }} />
      </div>
      {isTest ? <p className="mt-3 text-sm text-warning">Test · IT inbox only</p> : null}

      <div className="survey-body">
        <div key={screen.id + String(index)} className={`survey-panel${dir === "back" ? " is-back" : ""}`}>
        <h1 className="text-[1.45rem] leading-snug md:text-[1.6rem]">{screen.title}</h1>
        {screen.id === "welcome" ? (
          <p className="mt-3 max-w-[36ch] text-[0.98rem] leading-6 text-ink">
            Help us improve our equipment and services. Takes about 2 minutes. Your feedback will help us to serve you better.
          </p>
        ) : null}
        {"optional" in screen && screen.optional ? <p className="mt-2 text-sm text-muted">Optional</p> : null}

        {screen.id === "interaction" ? (
          <fieldset className="mt-5 space-y-2">
            <legend className="sr-only">{screen.title}</legend>
            {INTERACTION_TYPES.map((type) => (
              <label key={type} className={choiceClass}>
                <input
                  type="checkbox"
                  name="interaction"
                  className="h-4 w-4"
                  checked={answers.interactionTypes.includes(type)}
                  onChange={() => toggleInteraction(type)}
                />
                <span>{type === "other" ? "Other" : INTERACTION_LABELS[type]}</span>
              </label>
            ))}
            <p className="pt-1 text-sm text-muted">You can select more than one.</p>
            {answers.interactionTypes.includes("other") ? (
              <textarea
                className={`${controlClass} mt-3 h-28 resize-none py-3`}
                value={answers.other_improve}
                onChange={(event) => patch({ other_improve: event.target.value.slice(0, 500) })}
                maxLength={500}
                aria-label="Tell us what this is about"
                placeholder="Tell us what this is about"
              />
            ) : null}
          </fieldset>
        ) : null}

        {screen.id === "client" ? (
          <input
            className={`${controlClass} mt-5`}
            value={answers.clientName}
            onChange={(event) => patch({ clientName: event.target.value.slice(0, 160) })}
            maxLength={160}
            autoComplete="organization"
            aria-label="Name of client"
          />
        ) : null}

        {screen.id === "context" ? (
          <input
            className={`${controlClass} mt-5`}
            value={answers.equipmentReference}
            onChange={(event) => patch({ equipmentReference: event.target.value.slice(0, 160) })}
            maxLength={160}
            aria-label="Equipment name or reference"
          />
        ) : null}

        {screen.id === "overall" || screen.id === "rating" ? (
          <StarRating
            value={ratingValue}
            onChange={(value) => {
              if (screen.id === "overall") patch({ overallRating: value });
              else patch({ [screen.field]: value } as Partial<Answers>);
            }}
          />
        ) : null}

        {screen.id === "completed" ? (
          <ChoiceList
            name="completed"
            value={answers.installation_completed}
            options={COMPLETION_OPTIONS.map((value) => ({ value, label: value === "not_sure" ? "Not sure" : value === "yes" ? "Yes" : "No" }))}
            onChange={(value) => patch({ installation_completed: value as CompletionOption })}
          />
        ) : null}

        {screen.id === "ontime" ? (
          <ChoiceList
            name="ontime"
            value={answers.deliveryOnTime}
            options={DELIVERY_TIME_OPTIONS.map((value) => ({ value, label: DELIVERY_TIME_LABELS[value] }))}
            onChange={(value) => patch({ deliveryOnTime: value as DeliveryTimeOption })}
          />
        ) : null}

        {screen.id === "condition" ? (
          <ChoiceList
            name="condition"
            value={answers.goodsCondition}
            options={GOODS_CONDITION_OPTIONS.map((value) => ({ value, label: GOODS_CONDITION_LABELS[value] }))}
            onChange={(value) => patch({ goodsCondition: value as GoodsConditionOption })}
          />
        ) : null}

        {screen.id === "resolved" ? (
          <ChoiceList
            name="resolved"
            value={answers.maintenance_resolved}
            options={RESOLUTION_OPTIONS.map((value) => ({
              value,
              label: value === "not_sure" ? "Not sure" : value === "partly" ? "Partly" : value === "yes" ? "Yes" : "No",
            }))}
            onChange={(value) => patch({ maintenance_resolved: value as ResolutionOption })}
          />
        ) : null}

        {screen.id === "comment" ? (
          <div className="mt-5">
            <textarea
              className={`${controlClass} h-32 resize-none py-3`}
              maxLength={500}
              value={answers.comment}
              onChange={(event) => patch({ comment: event.target.value.slice(0, 500) })}
              aria-label="What is the one thing we could improve?"
            />
            <p className="mt-1 text-sm font-normal text-muted">{answers.comment.length}/500</p>
          </div>
        ) : null}

        {screen.id === "refer" ? (
          <ChoiceList
            name="refer"
            value={answers.wouldRefer}
            options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
            onChange={(value) => patch({ wouldRefer: value as "yes" | "no" })}
          />
        ) : null}

        {error ? <p className="mt-4 text-sm text-danger" role="alert">{error}</p> : null}
        </div>
      </div>

      <div className="survey-nav">
        {screen.id === "welcome" ? (
          <span />
        ) : (
          <button type="button" className={`${buttonClass} border border-line bg-surface text-ink`} onClick={goBack}>
            Back
          </button>
        )}
        <button
          type="button"
          className={`${buttonClass} bg-accent text-on-accent hover:bg-accent-deep`}
          onClick={goNext}
          disabled={busy}
        >
          {busy ? "Sending…" : screen.id === "welcome" ? "Start survey" : index === screens.length - 1 ? "Send feedback" : "Continue"}
        </button>
      </div>
    </article>
  );
}

function ThanksMessage() {
  return (
    <div className="survey-thanks">
      <div className="survey-thanks-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M5 12.5 9.2 16.5 19 7.5" />
        </svg>
      </div>
      <h1 className="mt-5 text-[1.45rem] leading-snug md:text-[1.6rem]">Thank you for submitting your response</h1>
      <p className="mt-3 max-w-[32ch] text-[0.98rem] leading-6 text-muted">
        Your feedback will help us to serve you better.
      </p>
    </div>
  );
}

function StarRating({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: Exclude<Rating, "not_applicable">) => void;
}) {
  const selected = STAR_RATINGS.indexOf(value as Exclude<Rating, "not_applicable">);
  const [burst, setBurst] = useState<number | null>(null);

  function pick(index: number) {
    const rating = STAR_RATINGS[index];
    if (!rating) return;
    onChange(rating);
    setBurst(index);
    window.setTimeout(() => setBurst((current) => (current === index ? null : current)), 520);
  }

  return (
    <div>
      <div className="survey-stars" role="radiogroup" aria-label="Satisfaction rating">
        {STAR_RATINGS.map((rating, index) => {
          const on = selected >= 0 && index <= selected;
          return (
            <button
              key={rating}
              type="button"
              role="radio"
              aria-checked={value === rating}
              aria-label={`${index + 1} star${index === 0 ? "" : "s"}`}
              className={`survey-star${on ? " is-on" : ""}${burst === index ? " is-blow" : ""}`}
              onClick={() => pick(index)}
            >
              <StarIcon filled={on} />
              {burst === index ? <Burst /> : null}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted">
        <span>Poor</span>
        <span>Excellent</span>
      </div>
    </div>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6">
      <path d="M12 3.6 14.7 9l5.8.8-4.2 4.1 1 5.8L12 16.9 6.7 19.7l1-5.8L3.5 9.8 9.3 9z" />
    </svg>
  );
}

function Burst() {
  const dots = [
    { dx: "-18px", dy: "-22px" },
    { dx: "16px", dy: "-20px" },
    { dx: "22px", dy: "8px" },
    { dx: "-20px", dy: "12px" },
    { dx: "2px", dy: "24px" },
  ];
  return (
    <span className="survey-burst" aria-hidden="true">
      {dots.map((dot) => (
        <i key={dot.dx} style={{ "--dx": dot.dx, "--dy": dot.dy } as React.CSSProperties} />
      ))}
    </span>
  );
}

function ChoiceList({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="mt-5 space-y-2">
      <legend className="sr-only">{name}</legend>
      {options.map((option) => (
        <label key={option.value} className={choiceClass}>
          <input
            type="radio"
            name={name}
            className="h-4 w-4"
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
