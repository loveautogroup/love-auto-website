import type { Metadata } from "next";
import Link from "next/link";
import LivePreviewGrid from "@/components/LivePreviewGrid";
import { TrackedPhoneLink } from "@/components/TrackedLink";
import { BreadcrumbSchema, FAQSchema } from "@/components/StructuredData";
import SiteBreadcrumb from "@/components/SiteBreadcrumb";
import { SITE_CONFIG } from "@/lib/constants";
import { BRANDS } from "@/data/brands";
import { fetchDmsInventory } from "@/lib/dmsInventory";

const PAGE_URL = "https://www.loveautogroup.net/used-cars-villa-park-il/";

const PAGE_TITLE = "Used Cars Villa Park IL | Lombard & DuPage | Love Auto Group";
const PAGE_DESCRIPTION = `Used cars in Villa Park, IL from ${SITE_CONFIG.priceRange.text}. Lexus, Subaru, Acura, Mazda and Honda with no dealer fees. Serving Lombard and DuPage County.`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    siteName: "Love Auto Group",
  },
};

const FAQ_ITEMS = [
  {
    question: "Where can I find used cars for sale in Villa Park, IL?",
    answer:
      "Love Auto Group is an independent used car dealer at 735 N Yale Ave, Unit A, Villa Park, IL 60181. We sell used cars and SUVs with a focus on Lexus, Subaru, Acura, Mazda and Honda.",
  },
  {
    question: "What are the best used car dealerships in Villa Park, Illinois?",
    answer: `Love Auto Group has been in business since 2014 and serves Villa Park and the surrounding DuPage County area. We have a ${SITE_CONFIG.reviews.google.rating}-star rating on Google. A free CARFAX report is included on the cars that show the CARFAX badge.`,
  },
  {
    question: "What used cars does Love Auto Group have in Villa Park?",
    answer:
      "Our inventory changes often. Typical models include the Subaru Forester, Outback and Crosstrek; the Lexus RX, ES and IS; the Honda CR-V, Accord and Pilot; the Acura MDX and TLX; and the Mazda CX-5. Browse what is on the lot today at loveautogroup.net/inventory.",
  },
  {
    question: "How much do used cars cost at Love Auto Group?",
    answer: `Most of our cars are priced from ${SITE_CONFIG.priceRange.text}. We charge no dealer fees. The only extras are what the state requires. We go over every number with you before you sign.`,
  },
  {
    question: "Do you offer financing on used cars?",
    answer:
      "Yes. We work with lenders who cover a range of credit situations. You can apply online at loveautogroup.net/financing or come in and we will walk through the options in person. You are also welcome to bring a loan approval from your own bank or credit union.",
  },
  {
    question: "Can I trade in my car in Villa Park?",
    answer:
      "Yes. You can bring your car by during open hours or start with the quick offer form at loveautogroup.net/sell-your-car. We tell you what we can offer and you can apply it toward your next car or take the offer on its own.",
  },
  {
    question: "Do you serve Lombard and the rest of DuPage County?",
    answer:
      "Yes. We are next door to Lombard and an easy drive from Elmhurst, Addison, Wheaton, Glen Ellyn and Oak Brook. Our lot is less than a mile from the Route 83 and St. Charles Road intersection.",
  },
  {
    question: "What are Love Auto Group's hours?",
    answer:
      "Tuesday through Saturday from 2:00 PM to 6:00 PM. We are closed Sunday and Monday. Other times are available by appointment. Call 630-359-3643 or text 312-925-7520.",
  },
];

export default async function UsedCarsVillaParkPage() {
  // Live stock, resolved at build so the cars are in the served HTML (the
  // client grid below only hydrates afterwards, and a crawler would see an
  // empty section). Same snapshot the brand pages use.
  const inventory = await fetchDmsInventory();
  const onLot = inventory
    .filter(
      (v) =>
        v.status === "available" &&
        Number.isFinite(v.price) &&
        v.price > 0 &&
        typeof v.slug === "string" &&
        v.slug.length > 0
    )
    .sort((x, y) => x.price - y.price);
  const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  const liveLine =
    onLot.length > 0
      ? `Right now we have ${onLot.length} used ${onLot.length === 1 ? "car" : "cars"} for sale, ${
          onLot.length === 1
            ? `priced at ${money(onLot[0].price)}`
            : `from ${money(onLot[0].price)} to ${money(onLot[onLot.length - 1].price)}`
        }.`
      : "";

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.loveautogroup.net/" },
          { name: "Used Cars in Villa Park, IL", url: PAGE_URL },
        ]}
      />
      <FAQSchema items={FAQ_ITEMS} />

      {/* Breadcrumb */}
      <SiteBreadcrumb trail={[{ label: "Used Cars in Villa Park, IL" }]} />

      {/* Hero. The first paragraph answers the search directly: who, where,
          what, price, fees, CARFAX, hours. */}
      <section className="bg-brand-navy text-white py-12 md:py-16 border-b border-white/[.14]">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-heading font-extrabold leading-[0.98] text-[clamp(1.9rem,5vw,3.5rem)]">
            Used Cars in Villa Park, IL
            <span className="block text-brand-red mt-2">
              In Business Since 2014
            </span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-ink-300 max-w-3xl">
            Love Auto Group is an independent used car dealer at 735 N Yale
            Ave, Unit A in Villa Park, IL. We sell used cars and SUVs near
            Lombard and across DuPage County. Most of our stock is Lexus,
            Subaru, Acura, Mazda and Honda, usually priced from{" "}
            {SITE_CONFIG.priceRange.text}. We charge no dealer fees and cars
            that show the CARFAX badge come with a free CARFAX report. We are
            open Tuesday to Saturday from 2 to 6 PM and other times by
            appointment.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/inventory"
              className="inline-flex items-center bg-brand-red hover:bg-brand-red-dark text-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              Browse Inventory
            </Link>
            <TrackedPhoneLink
              location="used_cars_villa_park_hero"
              href="tel:+16303593643"
              className="inline-flex items-center border border-white text-white hover:bg-white hover:text-brand-navy px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              Call (630) 359-3643
            </TrackedPhoneLink>
          </div>
        </div>
      </section>

      {/* Live inventory */}
      <section className="max-w-7xl mx-auto px-4 py-12" aria-labelledby="inv-heading">
        <div className="text-center mb-8">
          <h2
            id="inv-heading"
            className="font-heading font-extrabold text-2xl md:text-3xl text-brand-gray-900"
          >
            Used Cars For Sale in Villa Park Right Now
          </h2>
          <p className="mt-2 text-brand-gray-500">
            {liveLine} A free CARFAX report comes with the ones that show the badge.
          </p>
        </div>
        <LivePreviewGrid />
        {onLot.length > 0 && (
          <nav aria-label="Used cars for sale in Villa Park" className="mt-8">
            <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 text-sm">
              {onLot.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/inventory/${v.slug}/`}
                    className="text-brand-red hover:underline"
                  >
                    {v.year} {v.make} {v.model}
                  </Link>
                  <span className="text-brand-gray-500">
                    {" "}
                    — {money(v.price)}, {v.mileage.toLocaleString("en-US")} miles
                  </span>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="text-center mt-8">
          <Link
            href="/inventory"
            className="inline-flex items-center bg-brand-red hover:bg-brand-red-dark text-white px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
          >
            View Full Inventory
          </Link>
        </div>
      </section>

      {/* Editorial */}
      <article className="max-w-4xl mx-auto px-4 pb-12">
        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Buying a Used Car in Villa Park and DuPage County
          </h2>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            Love Auto Group has sold used cars since 2014 and works from one
            lot in Villa Park. We are an independent dealer rather than a
            chain. You deal directly with the people who bought the car and
            priced it and who will answer the phone after the sale.
          </p>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            Cars in DuPage County spend their lives on road salt and short
            commutes and highway runs into the city. A few habits help when you
            shop used here. Ask for the CARFAX report first. Look at the
            underbody for rust. Drive the car on a side street and on a
            highway. Then compare the full price with every fee included
            instead of the sticker alone. We cover the first of those in our
            page on{" "}
            <Link href="/free-carfax-villa-park/" className="text-brand-red hover:underline">
              free CARFAX reports
            </Link>
            .
          </p>
          <p className="text-brand-gray-700 leading-relaxed">
            We charge no dealer fees. Your price is the number on the listing
            plus what the state requires. Hear from local buyers on our{" "}
            <Link href="/reviews/" className="text-brand-red hover:underline">
              reviews page
            </Link>
            .
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            The Used Cars We Carry
          </h2>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            We buy a short list of makes on purpose. They tend to run for a
            long time and hold their value and cost less to keep on the road.
          </p>
          <ul className="space-y-2 text-brand-gray-700 leading-relaxed mb-4">
            <li>
              <Link href="/brands/subaru/" className="text-brand-red hover:underline font-semibold">Subaru</Link>
              {" "}for all-wheel drive that suits Chicago winters. Look for the
              Forester, Outback and Crosstrek.
            </li>
            <li>
              <Link href="/brands/lexus/" className="text-brand-red hover:underline font-semibold">Lexus</Link>
              {" "}for a quiet ride and comfort at used prices. The RX and ES
              are the usual picks.
            </li>
            <li>
              <Link href="/brands/acura/" className="text-brand-red hover:underline font-semibold">Acura</Link>
              {" "}for sporty handling with practical room. The MDX and TLX
              come through often.
            </li>
            <li>
              <Link href="/brands/mazda/" className="text-brand-red hover:underline font-semibold">Mazda</Link>
              {" "}for cars that are fun to drive without a high price tag. The
              CX-5 is a common find.
            </li>
            <li>
              <Link href="/brands/honda/" className="text-brand-red hover:underline font-semibold">Honda</Link>
              {" "}for everyday dependability. The CR-V, Accord and Pilot cover
              most families.
            </li>
          </ul>
          <p className="text-brand-gray-700 leading-relaxed">
            We also pick up{" "}
            <Link href="/brands/toyota/" className="text-brand-red hover:underline">
              Toyota
            </Link>{" "}
            models and the occasional domestic car when the right one turns up.
            Stock changes every week so the{" "}
            <Link href="/inventory/" className="text-brand-red hover:underline">
              current used car inventory
            </Link>{" "}
            is the best place to see what is here today.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Why Buy Local in Villa Park
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-brand-gray-700 leading-relaxed">
            <li>
              You can see the car and meet the person selling it. Our lot is
              about 20 miles west of Chicago and a short drive from most of
              DuPage County.
            </li>
            <li>
              Questions after the sale go to the same people who sold you the
              car instead of a call center.
            </li>
            <li>
              We price cars to sell. The listed price is a real price and not
              the opening bid in a long negotiation.
            </li>
            <li>
              You skip the city dealership markup and the long drive back when
              something needs attention.
            </li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Serving Lombard and Nearby DuPage County Towns
          </h2>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            We regularly sell to buyers from{" "}
            <Link href="/serving/lombard-il/" className="text-brand-red hover:underline">Lombard</Link>{", "}
            <Link href="/serving/elmhurst-il/" className="text-brand-red hover:underline">Elmhurst</Link>{", "}
            <Link href="/serving/addison-il/" className="text-brand-red hover:underline">Addison</Link>{", "}
            <Link href="/serving/wheaton-il/" className="text-brand-red hover:underline">Wheaton</Link>{", "}
            <Link href="/serving/glen-ellyn-il/" className="text-brand-red hover:underline">Glen Ellyn</Link>
            {" "}and{" "}
            <Link href="/serving/oak-brook-il/" className="text-brand-red hover:underline">Oak Brook</Link>
            . See the full list on our{" "}
            <Link href="/serving/dupage-county-il/" className="text-brand-red hover:underline">
              DuPage County page
            </Link>
            . The lot is an easy drive down Route 83 or St. Charles Road.
          </p>
          <p className="text-brand-gray-700 leading-relaxed">
            Shoppers from Chicago who want a fair price without the city
            dealership markup are welcome too.
          </p>
        </section>

        {/* NAP block — must match the Google Business Profile listing
            (GBP store code 06345907979509993852) exactly. Rendered from
            SITE_CONFIG so a site-wide NAP change stays in sync here.
            Page-level AutoDealer JSON-LD (address, geo, hours, areaServed)
            is already emitted on this page by LocalBusinessSchema in the
            root layout — do not add a second AutoDealer entity. */}
        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Visit Our Villa Park Car Dealership
          </h2>
          <div className="bg-white border border-ink-200 p-6">
            <p className="font-semibold text-brand-gray-900">
              {SITE_CONFIG.name}
            </p>
            <p className="text-brand-gray-700">{SITE_CONFIG.address.street}</p>
            <p className="text-brand-gray-700 mb-3">
              {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}{" "}
              {SITE_CONFIG.address.zip}
            </p>
            <p className="text-brand-gray-700 mb-4">
              <TrackedPhoneLink
                location="used_cars_villa_park_address"
                href={`tel:${SITE_CONFIG.phoneRaw}`}
                className="text-brand-red hover:underline font-semibold"
              >
                {SITE_CONFIG.phone}
              </TrackedPhoneLink>{" "}
              or text 312-925-7520
            </p>
            <h3 className="font-semibold text-brand-gray-900 mb-2">Hours</h3>
            <ul className="space-y-1 text-sm">
              {SITE_CONFIG.hours.map((h) => (
                <li key={h.day} className="flex justify-between max-w-xs">
                  <span className="text-brand-gray-500">{h.day}</span>
                  <span
                    className={
                      h.hours === "Closed"
                        ? "text-brand-red font-medium"
                        : "text-brand-gray-900 font-medium"
                    }
                  >
                    {h.hours}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-brand-gray-500">{SITE_CONFIG.hoursNote}</p>
            <p className="mt-4 text-sm">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE_CONFIG.address.full)}`}
                className="text-brand-red hover:underline font-semibold"
                rel="noopener"
              >
                Get directions on Google Maps
              </a>
            </p>
          </div>
        </section>

        {/* Brand hubs — the brief calls for links out to the brand pages
            so the geo hub feeds the make-level pages we want to rank. */}
        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Browse Our Villa Park Inventory by Brand
          </h2>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            Prefer to start with a make? Each brand page covers what we look
            for when we buy that make, plus the cars we have in stock today.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            {BRANDS.map((brand) => (
              <li key={brand.slug}>
                <Link
                  href={`/brands/${brand.slug}/`}
                  className="text-brand-red hover:text-brand-red-dark"
                >
                  Used {brand.displayName} →
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Used Car Financing in Villa Park, IL
          </h2>
          <p className="text-brand-gray-700 leading-relaxed mb-4">
            Looking for financing on a used car in Villa Park? Love Auto Group
            works with lenders who handle a range of credit situations from
            strong credit to rebuilding credit. You can{" "}
            <Link href="/financing/" className="text-brand-red hover:underline">
              apply online in minutes
            </Link>{" "}
            or come in and we&apos;ll walk you through your options in person.
          </p>
          <p className="text-brand-gray-700 leading-relaxed">
            No high-pressure tactics and no dealer fees. We explain every
            number before you put pen to paper. You can also bring a loan
            approval from your own bank or credit union.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">
            Sell or Trade Your Car in Villa Park
          </h2>
          <p className="text-brand-gray-700 leading-relaxed">
            Have a vehicle to sell or trade? We buy used cars directly from
            Villa Park area owners.{" "}
            <Link
              href="/sell-your-car"
              className="text-brand-red hover:underline"
            >
              Get a quick offer
            </Link>{" "}
            with no obligation. Trade-ins are welcome and you can put the
            offer toward your next car. We are most interested in Subaru,
            Lexus, Honda, Acura, Mazda and Toyota but we will look at
            anything.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-10">
          <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-6">
            Used Cars in Villa Park, IL: Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className="border-b border-ink-200 pb-6">
                <h3 className="font-heading font-bold text-brand-gray-900 mb-2">
                  {item.question}
                </h3>
                <p className="text-brand-gray-700 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="bg-brand-navy p-8 text-center text-white">
          <h2 className="font-heading font-extrabold text-2xl mb-2">
            Ready to Find Your Next Car in Villa Park?
          </h2>
          <p className="text-ink-300 mb-6">
            Stop in at 735 N Yale Ave, Unit A. You can also call 630-359-3643
            or text 312-925-7520. We are open Tuesday to Saturday from 2 to 6
            PM and other times by appointment.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/inventory"
              className="bg-brand-red hover:bg-brand-red-dark text-white px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              Browse Inventory
            </Link>
            <Link
              href="/contact/"
              className="border border-white text-white hover:bg-white hover:text-brand-navy px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
            >
              Get Directions
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
