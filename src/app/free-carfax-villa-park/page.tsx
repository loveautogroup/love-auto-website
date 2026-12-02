import type { Metadata } from "next";
import Link from "next/link";
import LivePreviewGrid from "@/components/LivePreviewGrid";
import CarfaxAdvantageBadge from "@/components/CarfaxAdvantageBadge";
import { TrackedPhoneLink } from "@/components/TrackedLink";
import { BreadcrumbSchema } from "@/components/StructuredData";
import SiteBreadcrumb from "@/components/SiteBreadcrumb";

const PAGE_TITLE = "Free CARFAX With the Car | Used Cars Near Chicago | Love Auto Group";
const PAGE_DESCRIPTION =
  "Our used cars come with a free CARFAX report you open yourself on the car's page. Look for the free-report badge. No signup and no email needed.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "https://www.loveautogroup.net/free-carfax-villa-park/" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://www.loveautogroup.net/free-carfax-villa-park/",
    type: "website",
    siteName: "Love Auto Group",
  },
};

export default function FreeCarfaxLanding() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://www.loveautogroup.net/" },
          {
            name: "Free Carfax Reports",
            url: "https://www.loveautogroup.net/free-carfax-villa-park/",
          },
        ]}
      />

      {/* Breadcrumb */}
      <SiteBreadcrumb trail={[{ label: "Free Carfax Reports" }]} />

      {/* Hero with badge */}
      <section className="bg-brand-navy text-white py-12 md:py-16 border-b border-white/[.14]">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-[1fr_auto] items-center gap-8">
          <div>
            <h1 className="font-heading font-extrabold leading-[0.98] text-[clamp(1.9rem,5vw,3.5rem)]">
              Free CARFAX Report on the Car&apos;s Page
              <span className="block text-brand-red mt-2">Open It Yourself. No Signup.</span>
            </h1>
            <p className="mt-4 text-lg md:text-xl text-ink-300 max-w-2xl">
              Our used cars in Villa Park, IL come with a free CARFAX history report wherever you see the free-report badge. Open the report yourself on the car&apos;s page before you visit. There is no email signup and no cost. There is nothing to request from us.
            </p>
          </div>
          <CarfaxAdvantageBadge size="lg" />
        </div>
      </section>

      {/* Editorial */}
      <article className="max-w-4xl mx-auto px-4 py-12">
        <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">How the Free CARFAX Report Works</h2>
        <p className="text-brand-gray-700 leading-relaxed mb-4">
          Open any car on our inventory page and look for the free-report badge. Click the <strong>CARFAX FREE REPORT</strong> button on the car&apos;s photo and the report opens in a new tab. You read it on your own time and on your own device. No signup. No email. No cost.
        </p>
        <p className="text-brand-gray-700 leading-relaxed mb-8">
          The report is already attached to the car. We do not run reports on request. If a car does not show the badge you can look at the car in person and ask us about its history when you visit.
        </p>

        <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">What Is in a CARFAX History Report</h2>
        <p className="text-brand-gray-700 leading-relaxed mb-4">
          A CARFAX report shows the ownership history with the number of previous owners and where the car was registered. It lists the title status and any reported accidents and service records. It also shows odometer readings at each reported event so you can see whether the mileage makes sense.
        </p>
        <p className="text-brand-gray-700 leading-relaxed mb-8">
          A private buyer pays around $40 to buy the same kind of report on the CARFAX website. On our cars with the free-report badge you open it at no cost.
        </p>

        <h2 className="font-heading font-extrabold text-2xl text-brand-gray-900 mb-4">Why It Helps When You Buy Used in Villa Park</h2>
        <p className="text-brand-gray-700 leading-relaxed mb-4">
          Cars in DuPage County have lived through Chicago winters and road salt and sometimes several owners. Reading the history before you visit lets you rule cars in or out from home. Then you can spend your time on the cars worth driving.
        </p>
        <p className="text-brand-gray-700 leading-relaxed">
          Ready to look? Browse the{" "}
          <Link href="/inventory/" className="text-brand-red hover:underline">current used car inventory</Link>
          {" "}or read about{" "}
          <Link href="/used-cars-villa-park-il/" className="text-brand-red hover:underline">used cars in Villa Park</Link>
          . You can also reach us at{" "}
          <TrackedPhoneLink location="free_carfax_villa_park" href="tel:6303593643" className="text-brand-red hover:underline font-semibold">(630) 359-3643</TrackedPhoneLink>
          {" "}with any question about a car.
        </p>
      </article>

      {/* Inventory preview */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="text-center mb-8">
          <h2 className="font-heading font-extrabold text-2xl md:text-3xl text-brand-gray-900">
            Browse Inventory. Free Carfax on Marked Listings
          </h2>
        </div>
        <LivePreviewGrid />
        <div className="text-center mt-10">
          <Link
            href="/inventory"
            className="inline-flex items-center bg-brand-red hover:bg-brand-red-dark text-white px-7 py-3.5 text-[12.5px] font-bold uppercase tracking-[0.08em]"
          >
            View All Inventory
          </Link>
        </div>
      </section>
    </>
  );
}
