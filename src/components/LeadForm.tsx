"use client";

import { trackFormSubmit, trackLeadContact } from "@/lib/analytics";

/**
 * LeadForm — the single inquiry form used across the site.
 *
 * Mounted on:
 *   - /contact page (full layout)
 *   - VDP "Ask about this" modal (pre-fills vehicleInterest)
 *   - Sticky site-wide "Get a quote" modal
 *
 * Posts to https://dms.loveautogroup.net/api/v1/public/leads which writes
 * to Prisma's customer table with leadStatus='NEW' so leads appear in
 * /dashboard/leads on the DMS side.
 *
 * Auth: x-intake-key header (ENG-107). Key is baked in at build time via
 *   NEXT_PUBLIC_DMS_INTAKE_KEY env var on Cloudflare Pages. Bridge mode on
 *   the DMS accepts missing keys until the env var is wired.
 *
 * Honeypot: hidden 'honeypot' field. Bots fill it; humans don't see it.
 *   The DMS silently accepts and drops honeypot-flagged submissions (200, no row).
 * TCPA: the text consent box is OPTIONAL (owner, 2026-12-12; carriers reject
 *   a forced box). marketingOptIn=false still sends the inquiry; the DMS
 *   stores it as "not opted in" and offer texts never go to that person.
 *
 * Phone normalization: user may type any US format; we normalize to E.164
 *   (+1XXXXXXXXXX) before sending so the DMS regex validates cleanly.
 */

import { useState } from "react";
import { LeadFormConsent } from "@/components/LeadFormConsent";
import { CONSENT_LANGUAGE, consentHashesFor } from "@/lib/consent-language";
import { useLanguage } from "@/context/LanguageContext";

const DMS_API_BASE =
  process.env.NEXT_PUBLIC_DMS_API_BASE ?? "https://dms.loveautogroup.net";

/** Intake key baked in at Cloudflare Pages build time. Empty = bridge mode. */
const INTAKE_KEY = process.env.NEXT_PUBLIC_DMS_INTAKE_KEY ?? "";

/**
 * Normalize any US phone string to E.164 (+1XXXXXXXXXX).
 * Strips all non-digits; prepends +1 if 10 digits remain.
 * Returns the cleaned string unchanged if it can't be normalized
 * (DMS schema will reject it and surface a validation error).
 */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  // Already E.164-ish or non-US — return as-is, DMS validates
  return raw.trim();
}

export interface LeadFormProps {
  /** Where this form lives — used as the leadSource tag. */
  source?: string;
  /** Pre-filled vehicle interest (e.g. "2017 Subaru Forester"). */
  initialVehicleInterest?: string;
  /**
   * VIN context for VDP form. Reserved for a future vehicle-id lookup
   * (when the site can resolve a VIN to a DMS vehicleId). Currently unused
   * in the payload — vehicleInterestText carries the human-readable label.
   */
  vehicleVin?: string;
  /** Submit-button label override. */
  submitLabel?: string;
  /** Callback fired on successful submission with the new lead id. */
  onSuccess?: (leadId: string) => void;
  /** Compact mode — denser layout for modal use. */
  compact?: boolean;
}

interface FormValues {
  name: string;
  phone: string;
  email: string;
  vehicleInterest: string;
  message: string;
  marketingOptIn: boolean;
  // Honeypot — hidden via CSS; bots fill it, humans leave it blank
  honeypot: string;
}

const INITIAL: FormValues = {
  name: "",
  phone: "",
  email: "",
  vehicleInterest: "",
  message: "",
  marketingOptIn: false,
  honeypot: "",
};

export default function LeadForm({
  source = "website",
  initialVehicleInterest = "",
  vehicleVin: _vehicleVin,  // reserved — see prop comment
  submitLabel,
  onSuccess,
  compact = false,
}: LeadFormProps) {
  const { t, locale } = useLanguage();
  // v3-2026-08-sms pair (Diane's ruling, approved by Jeremiah 2026-08-03 --
  // "yes for v3"): language lives in the version key itself, so whichever
  // string is rendered below is also the exact string that gets hashed.
  // v2-2026-06-sms stays FROZEN in the registry for prior submissions --
  // never point new submissions at it again.
  const optInLanguageVersion =
    locale === "es" ? "v3-2026-08-sms-es" : "v3-2026-08-sms-en";
  const [values, setValues] = useState<FormValues>({
    ...INITIAL,
    vehicleInterest: initialVehicleInterest,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Derive firstName / lastName from a single name field at submission time.
  function splitName(full: string): { firstName: string; lastName: string } {
    const parts = full.trim().split(/\s+/);
    const firstName = parts[0] ?? "";
    const lastName = parts.slice(1).join(" ");
    return { firstName, lastName };
  }

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Found in the website audit: this relied only on the submit button's
    // disabled={submitting} attribute — every other form in this codebase
    // (TestDriveForm, FinancingForm, QuickPreQualifyForm) also guards the
    // top of the handler explicitly.
    if (submitting) return;
    if (!values.name.trim()) {
      setError(t.leadForm.errName);
      return;
    }
    if (!values.phone.trim()) {
      setError(t.leadForm.errPhone);
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const { firstName, lastName } = splitName(values.name);
      const phone = normalizePhone(values.phone);

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      // Send intake key when present (bridge mode: key optional on DMS side
      // until REQUIRE_INTAKE_KEY=true is set in Vercel env).
      if (INTAKE_KEY) {
        headers["x-intake-key"] = INTAKE_KEY;
      }

      // S27: route through the same-origin Pages Function proxy. The
      // NEXT_PUBLIC_DMS_INTAKE_KEY never inlined into client bundles on
      // this build pipeline (compiled to an empty runtime env read), so
      // direct browser->DMS posts were dying with 401 "Missing
      // x-intake-key". The proxy attaches the key server-side.
      const res = await fetch(`/api/leads`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          firstName,
          lastName,
          phone,
          email: values.email || undefined,
          vehicleInterestText: values.vehicleInterest || undefined,
          message: values.message || undefined,
          source,
          marketingOptIn: values.marketingOptIn,
          optInLanguageVersion: optInLanguageVersion,
          consentHashes: await consentHashesFor(optInLanguageVersion),
          // Honeypot — always sent; real users leave it blank.
          // DMS silently drops submissions where it's non-empty.
          honeypot: values.honeypot,
          // UTM / referrer attribution
          referrer:
            typeof window !== "undefined" ? document.referrer || undefined : undefined,
          sourceMetadata:
            typeof window !== "undefined"
              ? (() => {
                  const p = new URLSearchParams(window.location.search);
                  const meta: Record<string, string> = {};
                  for (const key of [
                    "utm_source",
                    "utm_medium",
                    "utm_campaign",
                    "utm_term",
                    "utm_content",
                    "gclid",
                    "fbclid",
                  ] as const) {
                    const v = p.get(key);
                    if (v) meta[key] = v;
                  }
                  if (typeof window !== "undefined") {
                    meta.landingPage = window.location.href;
                  }
                  return Object.keys(meta).length ? meta : undefined;
                })()
              : undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          body.error || t.leadForm.errSubmit
        );
      }

      const body = await res.json();
      const leadId: string | null = body?.data?.leadId ?? null;
      setSuccess(t.leadForm.successBody.replace("{name}", firstName));
      setValues({ ...INITIAL, vehicleInterest: "" });
      trackFormSubmit(source);
      trackLeadContact(source);
      if (onSuccess && leadId) onSuccess(leadId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.leadForm.errGeneric
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="border border-brand-green/30 border-l-[3px] border-l-brand-green bg-brand-green/10 p-6">
        <div className="flex items-start gap-3">
          <svg
            className="w-6 h-6 text-brand-green flex-shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <h3 className="font-heading font-bold text-brand-gray-900">{t.leadForm.successHeading}</h3>
            <p className="mt-1 text-sm text-brand-gray-700">{success}</p>
          </div>
        </div>
      </div>
    );
  }

  const inputCss =
    "w-full border border-ink-200 bg-white px-3 py-2.5 text-sm text-brand-gray-900 placeholder:text-brand-gray-400 focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red";

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-3" : "space-y-4"}>
      {/* Honeypot — hidden via CSS; bots fill it, real users never see it */}
      <div aria-hidden="true" className="absolute -left-[9999px] -top-[9999px]">
        <label>
          {t.leadForm.honeypotLabel}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.honeypot}
            onChange={(e) => update("honeypot", e.target.value)}
          />
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-gray-700 mb-1">
          {t.leadForm.nameLabel} <span className="text-brand-red">*</span>
        </label>
        <input
          type="text"
          required
          className={inputCss}
          placeholder={t.leadForm.namePlaceholder}
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          autoComplete="name"
        />
      </div>

      <div className={compact ? "" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
        <div>
          <label className="block text-sm font-medium text-brand-gray-700 mb-1">
            {t.leadForm.phoneLabel} <span className="text-brand-red">*</span>
          </label>
          <input
            type="tel"
            required
            className={inputCss}
            placeholder={t.leadForm.phonePlaceholder}
            value={values.phone}
            onChange={(e) => update("phone", e.target.value)}
            autoComplete="tel"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-gray-700 mb-1">
            {t.leadForm.emailLabel}
          </label>
          <input
            type="email"
            className={inputCss}
            placeholder={t.leadForm.emailPlaceholder}
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            autoComplete="email"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-gray-700 mb-1">
          {t.leadForm.vehicleLabel}
        </label>
        <input
          type="text"
          className={inputCss}
          placeholder={
            initialVehicleInterest
              ? initialVehicleInterest
              : t.leadForm.vehiclePlaceholder
          }
          value={values.vehicleInterest}
          onChange={(e) => update("vehicleInterest", e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-brand-gray-700 mb-1">
          {t.leadForm.messageLabel}
        </label>
        <textarea
          rows={compact ? 3 : 4}
          className={inputCss + " resize-none"}
          placeholder={t.leadForm.messagePlaceholder}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
        />
      </div>

      <label className="flex items-start gap-2 text-xs text-brand-gray-700 cursor-pointer select-none">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 border-brand-gray-300 text-brand-red focus:ring-brand-red"
          checked={values.marketingOptIn}
          onChange={(e) => update("marketingOptIn", e.target.checked)}
        />
        <span>
          {CONSENT_LANGUAGE[optInLanguageVersion].tcpa_sms}
          {" "}{locale === "es" ? "Consulte nuestra" : "Please see our"}{" "}
          <a href="/privacy-policy/" target="_blank" rel="noopener noreferrer" className="underline text-brand-red">
            {locale === "es" ? "Política de Privacidad" : "Privacy Policy"}
          </a>
          {" "}{locale === "es" ? "y" : "and"}{" "}
          <a href="/terms/" target="_blank" rel="noopener noreferrer" className="underline text-brand-red">
            {locale === "es" ? "Términos y Condiciones" : "Terms and Conditions"}
          </a>.
        </span>
      </label>

      {/* CRM Phase 1 — Diane-approved informational disclosure about Jordan
          auto-responses + unsubscribe rights. Sits between the TCPA opt-in
          checkbox and the submit button so users see it before submitting. */}
      <LeadFormConsent />

      {error && (
        <div className="bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-brand-red text-white text-[12.5px] font-bold uppercase tracking-[0.08em] px-4 py-3.5 hover:bg-brand-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? t.leadForm.sending : (submitLabel ?? t.leadForm.submitDefault)}
      </button>
    </form>
  );
}
