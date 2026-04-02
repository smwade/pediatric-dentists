import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Claim Your Listing",
  description:
    "Are you a pediatric dentist? Claim your free listing on PediatricDentists.com to update your practice information and reach more families.",
};

export default function ClaimListingPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="mb-8 text-5xl">🦷</div>
      <h1 className="text-3xl font-extrabold">Claim Your Listing</h1>
      <p className="mt-4 text-muted-foreground">
        Are you a pediatric dentist? Claim your free listing to update your
        practice information, add photos, and connect with more families in
        your area.
      </p>
      <div className="mt-10 rounded-2xl border border-border/50 bg-gradient-to-b from-mint/20 to-transparent p-10">
        <p className="text-lg font-bold">Coming Soon</p>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;re building the claim listing feature. In the meantime, reach
          out to us through our{" "}
          <Link
            href="/contact"
            className="font-semibold text-primary hover:underline"
          >
            contact page
          </Link>{" "}
          to update your listing.
        </p>
      </div>
    </div>
  );
}
