"use client";

import XmasDeco from "@/components/xmas/XmasDeco";
import { useEffect, useState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Link from "next/link";
import Image from "next/image";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";
import CarfaxAdvantageBadge from "@/components/CarfaxAdvantageBadge";
import { useLanguage } from "@/context/LanguageContext";
import { trackOutboundClick, trackPhoneClick, trackTextClick } from "@/lib/analytics";
import { useReviews } from "@/context/ReviewsContext";
import { useGlobalTextPhone } from "@/data/useMerchandising";

// Maps NAV_LINKS href → translation key so we can look up the right label.
const NAV_KEY_MAP: Record<string, keyof ReturnType<typeof useLanguage>["t"]["nav"]> = {
  "/": "home",
  "/inventory": "inventory",
  "/financing": "financing",
  "/sell-your-car": "sellYourCar",
  "/about": "about",
  "/reviews": "reviews",
  "/faq": "faq",
  "/contact": "contact",
};

// Simple Carfax wordmark for the mobile-only banner.
function CarfaxWordmark() {
  return (
    <span
      className="inline-flex items-center bg-white border border-[#1A1919] px-1.5 py-0.5"
      role="img"
      aria-label="Free CARFAX report on all vehicles"
    >
      <Image
        src="/brand/carfax-logo.svg"
        alt="Carfax"
        width={56}
        height={12}
        className="h-3 w-auto"
        unoptimized
      />
    </span>
  );
}

export default function Header() {
  const googleReviews = useReviews();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();
  /* 🔑 THE SAME NUMBER THE DESKTOP BUTTON TEXTS. The owner moved texting to
     312-925-7520 on 2026-09-05 and it lives in the merchandising config, not
     in SITE_CONFIG. Hardcoding phoneRaw here would have shipped two different
     text numbers for the same action — desktop to one, mobile to another —
     with nothing failing to say so. useGlobalTextPhone already existed. */
  const globalTextPhone = useGlobalTextPhone();
  const textPhone =
    globalTextPhone && /^[0-9]{10,15}$/.test(globalTextPhone)
      ? globalTextPhone
      : SITE_CONFIG.phoneRaw;

  /**
   * Condensed header once the reader has scrolled past the top.
   *
   * The whole <header> is `sticky top-0`, so everything inside it stayed
   * pinned: on a 915px phone the utility strip plus the full-size logo held
   * ~390px — over 40% of the screen — while reading a vehicle page.
   *
   * Scrolled state drops the utility strips entirely and shrinks the logo,
   * keeping the phone button and the menu reachable, which are the two things
   * a shopper actually reaches for mid-page.
   *
   * Hysteresis (24 down / 8 up) rather than a single threshold: with one value,
   * collapsing changes the page height, which can move the scroll position back
   * across the boundary and oscillate.
   */
  const [condensed, setCondensed] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCondensed((was) => (was ? y > 8 : y > 24));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Collapse to zero height rather than display:none so it animates, and mark
  // it inert + hidden from assistive tech when closed.
  // py-0 matters: max-height:0 clips the CONTENT but leaves vertical padding,
  // so the collapsed strip still measured 12px on desktop. Zero the padding too
  // or the bar never fully disappears.
  const stripCollapse = condensed
    ? "max-h-0 py-0 opacity-0 overflow-hidden pointer-events-none"
    : "max-h-24 opacity-100";

  return (
    <header className="bg-brand-navy text-white sticky top-0 z-50 border-b border-white/[.14]">
      {/* Christmas 2026: roof snow and a string of big bulbs hanging under the
          header (hidden once the header condenses on scroll). */}
      <div className={`xm-header-deco ${condensed ? "is-condensed" : ""}`} aria-hidden="true">
        <XmasDeco kind="eaves" className="xm-header-eaves" opts={{ height: 48 }} />
        <XmasDeco kind="strand" className="xm-header-strand" opts={{ swags: 4, sag: 40, size: 1.3, spacing: 46, offset: 1 }} />
      </div>
      {/* Top bar — address, hours, reviews, phone, language. Hairline
          verticals instead of a bg pill, uppercase micro-label sizing. */}
      <div
        className={`bg-ink-950 text-[12.5px] px-4 hidden md:block transition-all duration-200 border-b border-white/[.14] ${condensed ? "" : "py-2"} ${stripCollapse}`}
        aria-hidden={condensed}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="hidden xl:inline text-ink-400 whitespace-nowrap">
              735 N Yale Ave, Unit A, Villa Park, IL 60181
            </span>
            <span className="hidden xl:inline-block w-px h-3.5 bg-white/[.14]" aria-hidden="true" />
            <CarfaxAdvantageBadge size="xs" />
          </div>
          <div className="flex items-center gap-4">
            {/* Google Reviews badge */}
            <a
              href={SITE_CONFIG.reviews.google.readUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackOutboundClick(SITE_CONFIG.reviews.google.readUrl, "google_reviews_header")
              }
              className="flex items-center gap-1.5 text-ink-300 hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span className="text-yellow-400 text-xs leading-none tracking-[1px]">★★★★★</span>
              <span className="font-semibold text-white">{googleReviews.rating}</span>
              <span className="text-ink-400 whitespace-nowrap">({googleReviews.reviewCount} reviews)</span>
            </a>
            <span className="w-px h-3.5 bg-white/[.14]" aria-hidden="true" />
            <span className="text-ink-300 uppercase text-[11px] tracking-[0.08em] font-semibold whitespace-nowrap">{t.header.hours}</span>
            <span className="w-px h-3.5 bg-white/[.14]" aria-hidden="true" />
            <a
              href={`tel:${SITE_CONFIG.phoneRaw}`}
              onClick={() => trackPhoneClick("header_credibility_strip")}
              className="text-brand-red-light hover:text-white font-bold tracking-[0.02em] whitespace-nowrap"
            >
              {SITE_CONFIG.phone}
            </a>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Mobile-only credibility strip */}
      <div
        className={`md:hidden bg-ink-950 px-4 flex items-center justify-between gap-2 text-[11px] border-b border-white/[.14] transition-all duration-200 ${condensed ? "" : "py-1.5"} ${stripCollapse}`}
        aria-hidden={condensed}
      >
        <div className="flex items-center gap-2 min-w-0">
          <CarfaxWordmark />
          <span className="text-ink-400">·</span>
          <span className="text-ink-300 font-semibold uppercase tracking-[0.03em] leading-tight">{t.header.freeCarfax}</span>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Main nav */}
      <nav
        className={`max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 transition-all duration-200 ${
          condensed ? "py-2" : "py-3"
        }`}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center group min-w-0 shrink xl:shrink-0">
          <Image
            src="/images/logo-primary-v2.svg"
            alt="Love Auto Group — Since 2014"
            width={440}
            height={160}
            className={`w-auto object-contain transition-all duration-200 ${
              condensed ? "h-11 md:h-14" : "h-16 sm:h-20 2xl:h-[104px]"
            }`}
            priority
          />
        </Link>

        {/* Desktop nav links — uppercase, tracked, 2px underline that turns
            red on hover/active. No background pill on hover. */}
        <div className="hidden xl:flex items-center gap-0.5">
          {NAV_LINKS.map((link) => {
            const key = NAV_KEY_MAP[link.href];
            const label = key ? t.nav[key] : link.label;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="px-2 2xl:px-3.5 py-2 text-[12px] 2xl:text-[12.5px] font-semibold uppercase tracking-[0.05em] 2xl:tracking-[0.07em] whitespace-nowrap text-white/70 border-b-2 border-transparent hover:text-white hover:border-brand-red transition-colors"
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* CTA + Phone (desktop) */}
        <div className="hidden xl:flex items-center gap-4 shrink-0">
          <a
            href={`tel:${SITE_CONFIG.phoneRaw}`}
            onClick={() => trackPhoneClick("header_desktop")}
            className="hidden 2xl:inline text-brand-red-light hover:text-white font-bold text-[13px] tracking-[0.02em] whitespace-nowrap"
          >
            {SITE_CONFIG.phone}
          </a>
          <Link
            href="/inventory"
            className="group inline-flex items-center gap-2 bg-brand-red hover:bg-brand-red-dark text-white px-5 py-2.5 text-[12.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
          >
            {t.header.browseInventory}
            <svg className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        {/* Mobile: phone + text + hamburger — flat squares, no rounded pills */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <a
            href={`tel:${SITE_CONFIG.phoneRaw}`}
            onClick={() => trackPhoneClick("header_mobile")}
            className="bg-brand-green text-white p-2.5"
            aria-label="Call Love Auto Group"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            </svg>
          </a>
          {/* Text, beside Call, on mobile only.
              🔴 TEXTING WAS DESKTOP-ONLY UNTIL 2026-09-12. TextUsButton is
              `hidden lg:flex`, so a phone visitor — which is most of them —
              had a way to CALL and no way to text at all. Owner asked for a
              competitor's call/text pill; this is the same capability put
              where the call button already lives, rather than a third
              floating control fighting StickyCTA for the same corner.
              ⚠️ Uses the dealership number, NOT the per-vehicle textPhone
              override. The header renders on every page and knows nothing
              about which car you are looking at; TextUsButton owns that
              resolution on a VDP and still does. */}
          <a
            href={`sms:${textPhone}?body=${encodeURIComponent("Hi, I'm interested in a vehicle on your lot.")}`}
            onClick={() => trackTextClick("header_mobile")}
            className="bg-brand-red text-white p-2.5"
            aria-label="Text Love Auto Group"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </a>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 border border-white/30 hover:border-white text-white transition-colors"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-brand-navy border-t border-white/[.14] pb-5">
          <div className="px-4 pt-1">
            {NAV_LINKS.map((link) => {
              const key = NAV_KEY_MAP[link.href];
              const label = key ? t.nav[key] : link.label;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-[15px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap text-white/75 hover:text-white border-b border-white/[.14]"
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="px-4 mt-4 flex gap-2.5">
            <Link
              href="/inventory"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 text-center bg-brand-red hover:bg-brand-red-dark text-white px-4 py-3 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors"
            >
              {t.header.browseInventory}
            </Link>
            <a
              href={`tel:${SITE_CONFIG.phoneRaw}`}
              onClick={() => {
                trackPhoneClick("header_mobile_menu");
                setMobileMenuOpen(false);
              }}
              className="flex-1 text-center border border-white/35 hover:border-white text-white px-4 py-3 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors"
            >
              Call
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
