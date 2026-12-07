"use client";

import XmasDeco from "@/components/xmas/XmasDeco";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG, NAV_LINKS } from "@/lib/constants";
import CarfaxAdvantageBadge from "@/components/CarfaxAdvantageBadge";
import InquiryModal from "@/components/InquiryModal";
import { useLanguage } from "@/context/LanguageContext";
import { trackOutboundClick, trackPhoneClick, trackTextClick } from "@/lib/analytics";
import { useReviews } from "@/context/ReviewsContext";
import { useChatWidget } from "@/context/ChatWidgetContext";
import { useGlobalTextPhone } from "@/data/useMerchandising";

// Maps NAV_LINKS href → translation key
const NAV_KEY_MAP: Record<string, string> = {
  "/": "home",
  "/inventory": "inventory",
  "/financing": "financing",
  "/sell-your-car": "sellYourCar",
  "/about": "about",
  "/reviews": "reviews",
  "/faq": "faq",
  "/contact": "contact",
};

// Geo landing pages, surfaced sitewide for crawl discovery. Villa Park leads
// because /used-cars-villa-park-il/ is the canonical target for the whole
// "used cars villa park il" cluster (/serving/villa-park-il/ canonicalizes
// to it, so that URL is deliberately NOT listed here).
const FOOTER_AREA_LINKS: { href: string; label: string }[] = [
  { href: "/used-cars-villa-park-il/", label: "Villa Park" },
  { href: "/serving/lombard-il/", label: "Lombard" },
  { href: "/serving/elmhurst-il/", label: "Elmhurst" },
  { href: "/serving/oak-brook-il/", label: "Oak Brook" },
  { href: "/serving/glen-ellyn-il/", label: "Glen Ellyn" },
  { href: "/serving/addison-il/", label: "Addison" },
  { href: "/serving/wheaton-il/", label: "Wheaton" },
  { href: "/serving/westmont-il/", label: "Westmont" },
  { href: "/serving/lisle-il/", label: "Lisle" },
  { href: "/serving/downers-grove-il/", label: "Downers Grove" },
  { href: "/serving/dupage-county-il/", label: "DuPage County" },
];

export default function Footer() {
  const googleReviews = useReviews();
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  const { open: chatOpen, setOpen: setChatOpen, unread } = useChatWidget();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const globalTextPhone = useGlobalTextPhone();
  const textPhone =
    globalTextPhone && /^[0-9]{10,15}$/.test(globalTextPhone)
      ? globalTextPhone
      : SITE_CONFIG.phoneRaw;

  return (
    <footer className="lag-footer bg-brand-navy text-white" role="contentinfo">
      <XmasDeco kind="strand" className="xm-row" opts={{ swags: 7, sag: 16, size: 0.8, spacing: 52, offset: 1 }} />
      {/*
        Redesign 2026-09 — the CTA band. "Get a quote" and "Chat with us"
        used to be floating pills fighting Text Us for the same corner on
        every page; both moved here, in the page flow, per Bob's concept
        ("Floating corner widgets: collapsed to ONE flat square action").
        Chat still opens the SAME ChatWidget panel (state now lives in
        ChatWidgetContext) — nothing about the chat itself changed, only
        where its switch lives.
      */}
      <div className="border-b border-white/[.14]">
        <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div>
            <p className="font-heading font-extrabold text-lg sm:text-xl leading-tight">
              Have a question about a car, or want a quote?
            </p>
            <p className="text-ink-300 text-sm mt-1">
              We answer in the chat window, or by phone at{" "}
              <a
                href={`tel:${SITE_CONFIG.phoneRaw}`}
                onClick={() => trackPhoneClick("footer_cta_band")}
                className="text-brand-red-light hover:text-white font-semibold"
              >
                {SITE_CONFIG.phone}
              </a>
              .
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setChatOpen(!chatOpen)}
              className="relative inline-flex items-center gap-2 border border-white/35 hover:border-white text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.07em] transition-colors"
            >
              Chat with us
              {unread && !chatOpen && (
                <span
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 bg-brand-red border-2 border-brand-navy"
                  aria-label="Unread reply"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setQuoteOpen(true)}
              className="inline-flex items-center gap-2 bg-brand-red hover:bg-brand-red-dark text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.07em] transition-colors"
            >
              Get a quote
            </button>
          </div>
        </div>
      </div>

      <InquiryModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        source="website-footer-cta"
        title="Get a quote"
        subtitle="We'll reach out within an hour during business hours."
      />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: About */}
          <div>
            <div className="mb-4">
              <Image
                src="/images/logo.png"
                alt="Love Auto Group — Since 2014"
                width={180}
                height={66}
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="text-ink-300 text-sm leading-relaxed">
              {t.footer.about}
            </p>

            {/* Carfax Advantage Dealer accreditation */}
            <div className="mt-5">
              <CarfaxAdvantageBadge size="sm" />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-bold text-[11px] uppercase tracking-[0.12em] text-white mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2">
              {NAV_LINKS.map((link) => {
                const key = NAV_KEY_MAP[link.href] as keyof typeof t.nav | undefined;
                const label = key ? t.nav[key] : link.label;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ink-300 hover:text-white text-[13.5px] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Hours */}
          <div>
            <h3 className="font-bold text-[11px] uppercase tracking-[0.12em] text-white mb-4">
              {t.footer.businessHours}
            </h3>
            <ul className="space-y-1.5 text-[13.5px] border-t border-white/[.14] pt-3">
              {SITE_CONFIG.hours.map((h) => (
                <li key={h.day} className="flex justify-between border-b border-white/[.08] pb-1.5">
                  <span className="text-ink-300">{h.day}</span>
                  <span
                    className={
                      h.hours === "Closed"
                        ? "text-brand-red font-semibold"
                        : "text-ink-200 font-semibold tabular-nums"
                    }
                  >
                    {h.hours}
                  </span>
                </li>
              ))}
            </ul>
            <p className="xm-only xm-closed-hours mt-3 text-[12.5px]">{t.xmas.closedDay}</p>
            <p className="mt-3 text-[12.5px] text-ink-300">{t.footer.byAppointment}</p>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="font-bold text-[11px] uppercase tracking-[0.12em] text-white mb-4">
              {t.footer.contactUs}
            </h3>
            <ul className="space-y-3 text-[13.5px]">
              <li>
                <a
                  href={`tel:${SITE_CONFIG.phoneRaw}`}
                  onClick={() => trackPhoneClick("footer")}
                  className="flex items-center gap-2 text-brand-red-light hover:text-white font-bold transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li>
                <a
                  href={`sms:${textPhone}?body=${encodeURIComponent("Hi, I'm interested in a vehicle on your lot.")}`}
                  onClick={() => trackTextClick("footer")}
                  className="flex items-center gap-2 text-ink-300 hover:text-white font-semibold transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Text us
                </a>
              </li>
              <li className="flex items-start gap-2 text-ink-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>
                  {SITE_CONFIG.address.street}
                  <br />
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}{" "}
                  {SITE_CONFIG.address.zip}
                </span>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="flex items-center gap-2 text-ink-300 hover:text-white transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.reviews.google.readUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackOutboundClick(SITE_CONFIG.reviews.google.readUrl, "google_reviews_footer")
                  }
                  className="flex items-center gap-2 text-ink-300 hover:text-white transition-colors mt-4 pt-4 border-t border-white/[.14]"
                >
                  <svg viewBox="0 0 24 24" width={16} height={16} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span className="flex items-center gap-1">
                    <span className="text-yellow-400 text-xs tracking-[1px]">★★★★★</span>
                    <span className="text-xs">
                      {googleReviews.rating} ({googleReviews.reviewCount} reviews)
                    </span>
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/*
          Areas We Serve — sitewide geo link row (Anna gap-zone 2026-07-27).
          Purpose is crawl discovery, not decoration. GSC URL Inspection found
          /used-cars-villa-park-il/ stuck at "Discovered - currently not
          indexed" (never crawled in 8 weeks despite sitemap priority 0.9),
          and the Wheaton/Westmont/Lisle/Downers Grove pages entirely "unknown
          to Google". A footer link appears on every page on the site, so it is
          the strongest internal crawl signal available without new content.
          Keep these links crawlable <Link>s — do not swap for a JS dropdown.
        */}
        <div className="mt-10 pt-6 border-t border-white/[.14]">
          <h3 className="font-bold text-[11px] uppercase tracking-[0.12em] text-white mb-3">
            {t.footer.areasServed}
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[13.5px]">
            {FOOTER_AREA_LINKS.map((area) => (
              <li key={area.href}>
                <Link
                  href={area.href}
                  className="text-ink-300 hover:text-white transition-colors"
                >
                  {area.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-white/[.14] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-ink-400">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. {t.footer.rights}
          </p>
          <div className="flex gap-4">
            <Link href="/privacy-policy/" className="hover:text-ink-200">
              {t.footer.privacy}
            </Link>
            <Link href="/terms/" className="hover:text-ink-200">
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
