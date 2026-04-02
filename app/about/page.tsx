import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "PediatricDentists.com helps parents find trusted pediatric dentists in their area.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="mb-10 rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8 text-center">
        <h1 className="text-3xl font-extrabold">
          About PediatricDentists.com
        </h1>
        <p className="mt-2 text-muted-foreground">
          Making dental care less scary, one smile at a time
        </p>
      </div>

      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <p className="text-lg">
          PediatricDentists.com is the easiest way for parents to find trusted
          pediatric dentists in their area. We believe every child deserves
          access to quality dental care, and finding the right dentist
          shouldn&apos;t be stressful.
        </p>
        <p>
          Our directory includes verified practice information, office hours,
          contact details, and real Google ratings to help you make an informed
          decision for your family.
        </p>
        <p>
          Whether you&apos;re looking for your child&apos;s first dental visit
          or switching to a new practice, we make it simple to compare pediatric
          dentists by location and find the perfect fit.
        </p>

        <div className="rounded-2xl bg-sunshine/15 p-8">
          <h2 className="text-xl font-bold text-foreground">
            Are You a Pediatric Dentist?
          </h2>
          <p className="mt-2">
            Claim your free listing to update your practice information, add
            photos, and connect with more families in your area.
          </p>
          <Link
            href="/claim-listing"
            className="mt-4 inline-flex rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Claim Your Listing
          </Link>
        </div>
      </div>
    </div>
  );
}
