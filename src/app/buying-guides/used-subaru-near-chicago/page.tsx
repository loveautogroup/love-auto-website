import type { Metadata } from "next";
import Link from "next/link";
import {
  BreadcrumbSchema,
  FAQSchema,
} from "@/components/StructuredData";
import { SITE_CONFIG } from "@/lib/constants";
import { MODEL_LANDINGS } from "@/data/modelLandings";
import { TrackedPhoneLink } from "@/components/TrackedLink";
import SiteBreadcrumb from "@/components/SiteBreadcrumb";
import { lastUpdated, GUIDE_PATHS, GUIDE_FALLBACK_ISO } from "@/lib/lastUpdated";

const updated = lastUpdated(GUIDE_PATHS.subaru, GUIDE_FALLBACK_ISO);

/**
 * Buying guide — "Where to Buy a Used Subaru Near Chicago"
 *
 * Built 2026-05-02 to close the AEO Q5 gap surfaced in the multi-engine
 * audit (aeo-audit-2026-05-02-full.md). All four engines surface only
 * franchise dealers (Berman Subaru, Grand Subaru, McGrath Evanston,
 * Autobarn Countryside) on "where to buy a used Subaru near Chicago."
 *
 * This page competes directly. Long-form, FAQPage schema, internal
 * links to the brand page and the DuPage hub. Header explicitly carries
 * "Used Subaru Near Chicago" so engines can lift the heading verbatim.
 */

const PAGE_URL =
  "https://www.loveautogroup.net/buying-guides/used-subaru-near-chicago/";

const FAQS = [
  {
    question: "Where can I buy a used Subaru near Chicago?",
    answer:
      "Love Auto Group at 735 N Yale Ave in Villa Park, IL is an independent used Subaru dealer twenty minutes west of downtown Chicago. We carry Subaru, Lexus, Acura, Honda, Toyota, and Mazda. Buyers regularly come from across DuPage County, the western Chicago suburbs, and the city itself. Franchise Subaru dealers near Chicago include Berman Subaru of Chicago (Irving Park Rd), Grand Subaru in Bensenville, McGrath Subaru of Evanston in Skokie, Autobarn Subaru of Countryside, Muller Subaru in Highland Park, and International Subaru in Tinley Park.",
  },
  {
    question: "What is the difference between buying a used Subaru from an independent dealer vs. a franchise Subaru store?",
    answer:
      "Franchise Subaru stores carry Certified Pre-Owned (CPO) inventory with a 152-point inspection and a manufacturer-backed warranty, which is the right call if you want a current-generation Forester or Outback with factory backing. Independent dealers like Love Auto Group focus on a different value point. We buy 2014 to 2018 Foresters, Outbacks, and Crosstreks at the value sweet spot, sell them at lower price points than franchise CPO, and back the deal with a free Carfax. Same drivetrains, lower overhead, lower price.",
  },
  {
    question: "What years of used Subaru are the value sweet spot?",
    answer:
      "Second-generation 2014 to 2018 Foresters, Outbacks, and Crosstrekss are the value sweet spot. The FB25 four-cylinder boxer engine introduced for 2014 redesigned the head gasket area that troubled earlier 2.5L engines. Symmetrical all-wheel drive in this generation has proven durable past 250,000 miles when the CVT fluid is serviced every 30,000 to 40,000 miles. Prices in this generation have come down from new but the cars still feel current inside, and the depreciation curve has flattened, which protects your resale value if you sell in two or three years.",
  },
  {
    question: "Is a used Subaru a good winter car for the Chicago suburbs?",
    answer:
      "Yes. Chicago winters get unplowed side streets, salt slop, and the occasional foot of snow overnight. Subaru's symmetrical all-wheel drive runs full-time, sends power to all four wheels by default, and adjusts torque before the wheels slip. Combined with 8.7 inches of ground clearance on the Forester and Outback, the result is a car that handles a Chicago suburbs winter without drama.",
  },
  {
    question: "Should I worry about Subaru head gasket failures?",
    answer:
      "Not on the cars we sell. Head gasket failures are real but they were specific to the EJ25 four-cylinder used through about 2011. Foresters, Outbacks, and Crosstreks from 2014 forward use the FB25 engine, which redesigned the gasket and head architecture. It is no longer the worry it used to be, but ask to see the Carfax and service history if you want peace of mind on gasket area and coolant condition.",
  },
  {
    question: "Forester or Outback: which is the better used buy?",
    answer:
      "Both have the same symmetrical AWD and roughly the same ground clearance. The Forester is shorter overall, has a taller upright body, gives better visibility for shorter drivers, and is the easier vehicle to park. The Outback has a longer wheelbase that feels more planted on highway drives, more interior space, and a quieter ride. For a buyer who drives mostly suburban streets and wants the most utility per dollar, the Forester wins. For a buyer who commutes long distances on I-355 or I-294 daily, the Outback is the more comfortable choice.",
  },
  {
    question: "Is the Subaru CVT reliable in used Foresters and Outbacks?",
    answer:
      "Yes when the fluid is changed every 30,000 to 40,000 miles. Subaru's CVT (Lineartronic) had some early issues on 2010 to 2014 models that Subaru addressed under a warranty extension. Post-2015 units have proven durable in the 200,000 mile range. We pull the dipstick and check fluid color on every CVT Subaru and only list the ones with documented service history. CVT fluid that looks dark or smells burnt is a buy-stage walk-away for us.",
  },
  {
    question: "Do you serve buyers from Chicago and the western suburbs?",
    answer:
      "Yes. We are located at 735 N Yale Ave in Villa Park, which is centrally placed for the entire DuPage County and western Chicago suburbs market. Buyers regularly come to us from Lombard, Elmhurst, Oak Brook, Glen Ellyn, Addison, Wheaton, Naperville, Lisle, Bloomingdale, and Hinsdale, from Countryside, La Grange, and Westchester to our south via I-294, and from Chicago itself. Westbound from the city it is roughly twenty minutes via I-290. Call (630) 359-3643 if you have a specific Subaru model or trim in mind.",
  },
];

// Title/description rewritten 2026-07-27 (Anna gap-zone). This page ranked
// position 8.2-9.4 on ~370 impressions across a year for question-form
// queries ("where is the best place to buy a used subaru in countryside?")
// and earned ZERO clicks. The old title led with "Where to Buy a Used Subaru
// Near Chicago" at 73 characters — truncated in SERP, and "Near Chicago"
// does not visibly answer a searcher who typed their own suburb's name.
// New title front-loads the answer (who we are, where we are) inside ~60
// chars; the description names the specific towns those queries come from so
// the snippet reads as a direct answer.
export const metadata: Metadata = {
  title: "Used Subaru Dealer in Villa Park, IL | Love Auto Group",
  description:
    "Used Subaru Forester, Outback and Crosstrek for the western Chicago suburbs, from our Villa Park, IL lot. Free CARFAX on all vehicles. No dealer fees.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Used Subaru Dealer in Villa Park, IL | Love Auto Group",
    description:
      "Independent used Subaru dealer in Villa Park, IL, serving Countryside, Hinsdale, La Grange, and the western Chicago suburbs. AWD Foresters, Outbacks, and Crosstreks. Free Carfax, no dealer fees.",
    url: PAGE_URL,
    type: "article",
    siteName: "Love Auto Group",
  },
};

export default function UsedSubaruNearChicagoPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.loveautogroup.net/" },
          {
            name: "Buying Guides",
            url: "https://www.loveautogroup.net/buying-guides/",
          },
          {
            name: "Used Subaru Near Chicago",
            url: PAGE_URL,
          },
        ]}
      />
      <FAQSchema items={FAQS} />

      <SiteBreadcrumb trail={[{ label: "Used Subaru Near Chicago" }]} />

      <article className="max-w-3xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-brand-gray-900 leading-tight">
            Where to Buy a Used Subaru Near Chicago
          </h1>
          <p className="mt-3 text-brand-gray-500 text-sm">
            By the team at Love Auto Group, Villa Park IL · Updated {updated.label}
          </p>
        </header>

        <div className="prose prose-lg max-w-none">
          <p className="text-lg text-brand-gray-800 leading-relaxed">
            <strong>If you want a used Subaru near Chicago, you have two
            real options: a franchise Subaru store (Berman, Grand, McGrath
            Evanston, Autobarn Countryside, Muller, International Orland)
            or an independent specialist like us at Love Auto Group in
            Villa Park.</strong> Both have a place. This guide explains
            when each makes sense, what to look for, and where the value
            sits on a 2014 to 2018 Forester, Outback, or Crosstrek. Our
            cars are usually priced from {SITE_CONFIG.priceRange.text} with
            no dealer fees.
          </p>

          <h2>Independent vs. Franchise Subaru Dealer Near Chicago</h2>

          <p>
            Franchise Subaru stores carry Certified Pre-Owned (CPO)
            inventory: late-model used cars (typically four years old or
            less, under 80,000 miles) that have passed Subaru&apos;s
            152-point inspection, come with a manufacturer-backed
            warranty, and are sold at a CPO price premium. If you want a
            2022 Forester with factory backing and you are paying close
            to new-car price, that is the right path. Berman Subaru of
            Chicago, Grand Subaru in Bensenville, McGrath Evanston in
            Skokie, Autobarn Countryside, Muller in Highland Park, and
            International Subaru in Tinley Park all run good CPO programs.
          </p>

          <p>
            Independent specialists like us focus on a different price
            point. We buy second-generation 2014 to 2018 Foresters,
            Outbacks, and Crosstreks at the value sweet spot and price
            them well below CPO. The drivetrains in this generation are
            essentially the same as the ones the franchise stores
            recondition. The difference is we do not carry franchise
            overhead, so the price drops by several thousand dollars. The
            trade-off is no Subaru factory warranty (we offer aftermarket
            service contracts as a separate line item) and a smaller
            inventory.
          </p>

          <p>
            Love Auto Group is an independent dealer in Villa Park and has
            been in business since 2014. Subaru
            is one of the makes we know best, and a free Carfax report is
            available on every vehicle.
          </p>

          <h2>The Value Sweet Spot: 2014 to 2018 Subarus</h2>

          <p>
            Subaru redesigned the four-cylinder engine for the 2014 model
            year. The new FB25 engine resolved the head gasket issues
            that troubled the older EJ25, and the platform has now logged
            ten-plus years of real-world reliability data. Foresters and
            Outbacks from this era routinely run past 250,000 miles when
            properly maintained. Pricing for this generation has come
            down enough from new that buyers can step into a clean
            example for $9,000 to $15,000, but the cars still feel
            current inside.
          </p>

          <p>
            When we buy a Subaru for the lot, we look hardest at the 80,000
            to 140,000 mile band. That sounds like a lot of miles to first-time
            buyers, but on a 2014 to 2018 Subaru, 100,000 miles is barely
            halfway through life if the previous owner followed the service
            schedule. The Carfax tells us whether they did. We pull a free
            Carfax on every vehicle and review it before we list.
          </p>

          <h2>Models We Keep in Rotation</h2>

          <h3>Subaru Forester (2014 to 2018)</h3>
          <p>
            The volume runner. Compact SUV body, tall upright seating
            position, 8.7 inches of ground clearance, and Subaru&apos;s
            full-time symmetrical all-wheel drive. The 2.5L FB25
            four-cylinder is the right engine for most buyers. The 2.0XT
            turbo is fun but rare on the used market and usually commands
            a premium that does not match the actual durability data.
            Trims to know: base, Premium (the value pick), Limited
            (leather, sunroof), and Touring (everything).
          </p>
          <p>
            <Link href="/used/subaru-forester/">
              See the used Subaru Foresters on our lot now
            </Link>
            .
          </p>

          <h3>Subaru Outback (2015 to 2018)</h3>
          <p>
            Same drivetrain as the Forester, longer wheelbase, more
            interior space, and a smoother highway ride. The 2.5L
            four-cylinder is fine for most. The 3.6R six-cylinder has
            real passing power but drops fuel economy from 30 MPG highway
            to 27. The Outback is the right call for a buyer with a long
            commute on the toll roads.
          </p>
          <p>
            <Link href="/used/subaru-outback/">
              See the used Subaru Outbacks on our lot now
            </Link>
            .
          </p>

          <h3>Subaru Crosstrek (2014 to 2017)</h3>
          <p>
            Subaru&apos;s smallest AWD model. Lighter, easier to park,
            better fuel economy than the Forester, less cargo space.
            Ground clearance is 8.7 inches, the same as the Forester,
            which makes it more capable than its size suggests. The 2.0L
            four-cylinder is leisurely but reliable.
          </p>
          <p>
            <Link href="/used/subaru-crosstrek/">
              See the used Subaru Crosstreks on our lot now
            </Link>
            .
          </p>

          <h3>Subaru Legacy (2014 to 2018)</h3>
          <p>
            The sedan in the lineup. Same engines and AWD as the Outback
            in a sedan body. Fewer buyers come asking for the Legacy
            specifically, but when one lands on the lot in good shape, it
            is one of the best AWD sedans on the used market for the
            price.
          </p>

          <h2>What to Look for on a Used Subaru</h2>

          <ul>
            <li>
              Head gasket area and coolant condition (less of a concern
              on FB25 engines than the older EJ25, but worth checking anyway)
            </li>
            <li>
              CVT transmission fluid color and condition. CVT fluid that
              looks dark or smells burnt is a buy-stage walk-away
            </li>
            <li>All-wheel drive engagement and rear differential</li>
            <li>
              Suspension wear, especially front struts and rear control
              arm bushings on Outbacks
            </li>
            <li>
              Brake pad and rotor thickness, parking brake adjustment
            </li>
            <li>
              Tires: matched set, even wear, adequate tread depth (AWD
              vehicles need matched tires within 2/32&quot; tread depth
              difference or the AWD system can develop driveline bind)
            </li>
            <li>Carfax review for documented service history</li>
            <li>
              Interior electronics, including the touchscreen, every
              power feature, and every seat adjustment
            </li>
          </ul>

          <h2>Subaru AWD vs. 4WD for Chicago Winters</h2>

          <p>
            Subaru&apos;s symmetrical all-wheel drive is a full-time
            system that splits torque between the front and rear axles
            with a center differential. It is always on, requires no
            driver input, and adjusts torque before a wheel actually
            slips. This is different from the part-time 4WD systems on
            trucks and body-on-frame SUVs (Tacoma, 4Runner, Wrangler),
            which the driver engages with a lever or button for off-road
            use.
          </p>

          <p>
            For the Chicago suburbs in winter, full-time AWD is the
            better tool. Side streets in Villa Park, Lombard, Elmhurst,
            and the rest of DuPage County see plowing once or twice a
            day in heavy storms, which means most of the time you are
            driving on packed snow with patches of ice. The Subaru
            system handles that without the driver thinking about it.
            We sell more Foresters and Outbacks in November and
            December than any other time of year.
          </p>

          <h2>Where Buyers Come From</h2>

          <p>
            Villa Park is centrally placed for the western Chicago
            suburbs. We get drive-ins from Lombard (5 minutes), Elmhurst
            (10 minutes), Oak Brook (10 minutes), Glen Ellyn (12 minutes),
            Addison (5 minutes), Wheaton, Naperville, Lisle, Bloomingdale,
            and Hinsdale, plus regular trips from Chicago via I-290 (about
            25 minutes from the Loop in normal traffic).
          </p>

          <p>
            For buyers further east in Cook County or the North Shore,
            we are happy to text or email video walkarounds of any
            specific vehicle before you make the trip out. Call (630)
            359-3643 to set that up.
          </p>

          <h2>Frequently Asked Questions</h2>

          {FAQS.map((faq, i) => (
            <div key={i} className="mb-6">
              <h3 className="font-heading font-bold text-lg text-brand-gray-900">
                {faq.question}
              </h3>
              <p className="text-brand-gray-700 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}

          <h2>Browse Current Inventory</h2>

          <p>
            See what we have on the lot right now:
          </p>

          <ul className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
            <li>
              <Link
                href="/brands/subaru/"
                className="block bg-white border border-ink-200 p-4 hover:border-brand-red transition-colors"
              >
                <div className="font-semibold text-brand-gray-900">
                  Used Subaru Inventory
                </div>
                <div className="text-sm text-brand-gray-500 mt-0.5">
                  Live from our Villa Park lot
                </div>
              </Link>
            </li>
            {MODEL_LANDINGS.filter((m) => m.brandSlug === "subaru").map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/used/${m.slug}/`}
                  className="block bg-white border border-ink-200 p-4 hover:border-brand-red transition-colors"
                >
                  <div className="font-semibold text-brand-gray-900">
                    Used {m.make} {m.model}
                  </div>
                  <div className="text-sm text-brand-gray-500 mt-0.5">
                    Prices and what is on our lot now
                  </div>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/serving/dupage-county-il/"
                className="block bg-white border border-ink-200 p-4 hover:border-brand-red transition-colors"
              >
                <div className="font-semibold text-brand-gray-900">
                  Used Cars in DuPage County
                </div>
                <div className="text-sm text-brand-gray-500 mt-0.5">
                  Serving the western suburbs since 2014
                </div>
              </Link>
            </li>
            <li>
              <Link
                href="/free-carfax-villa-park/"
                className="block bg-white border border-ink-200 p-4 hover:border-brand-red transition-colors"
              >
                <div className="font-semibold text-brand-gray-900">
                  Free Carfax Reports
                </div>
                <div className="text-sm text-brand-gray-500 mt-0.5">
                  Carfax Advantage Dealer
                </div>
              </Link>
            </li>
            <li>
              <Link
                href="/financing/"
                className="block bg-white border border-ink-200 p-4 hover:border-brand-red transition-colors"
              >
                <div className="font-semibold text-brand-gray-900">
                  Apply for Financing
                </div>
                <div className="text-sm text-brand-gray-500 mt-0.5">
                  Multiple lenders, all credit welcome
                </div>
              </Link>
            </li>
          </ul>

          <h2>Stop In or Call</h2>

          <p>
            Love Auto Group, 735 N Yale Ave, Unit A, Villa Park, IL 60181. Phone
            (630) 359-3643. Tue-Sat 2-6 PM. Other times by
            appointment.
          </p>

          <p>
            In business since 2014, specializing in
            makes including Subaru, Lexus, Acura, Honda, Toyota,
            and Mazda.
          </p>
        </div>
      </article>

      <section className="bg-brand-navy text-white py-12 mt-12 border-t border-white/[.14]">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-heading font-extrabold text-2xl md:text-3xl mb-4">
            Looking for a specific Subaru?
          </h2>
          <p className="text-ink-300 mb-6">
            Tell us what you want and we will let you know when one
            lands. We get fresh inventory every week.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <TrackedPhoneLink
              location="buying_guide_subaru_cta"
              href={`tel:${SITE_CONFIG.phoneRaw}`}
              className="inline-flex items-center justify-center bg-brand-red hover:bg-brand-red-dark text-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors"
            >
              Call {SITE_CONFIG.phone}
            </TrackedPhoneLink>
            <Link
              href="/contact/"
              className="inline-flex items-center justify-center border border-white/35 hover:border-white hover:bg-white/[.06] text-white px-6 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors"
            >
              Send a message
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
