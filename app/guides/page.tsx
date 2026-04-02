import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildItemListSchema,
} from "@/components/seo/json-ld";
import { guides } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Parent Guides to Pediatric Dental Care",
  description:
    "Free, evidence-based guides for parents about children's dental care. Learn about first visits, cavity prevention, teething, choosing a dentist, and more.",
  alternates: {
    canonical: "/guides",
  },
};

export default function GuidesPage() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          { name: "Parent Guides", url: `${siteUrl}/guides` },
        ])}
      />
      <JsonLd
        data={buildItemListSchema(
          guides.map((g) => ({
            name: g.title,
            url: `${siteUrl}/guides/${g.slug}`,
          }))
        )}
      />

      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="mb-10 rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8 text-center">
          <h1 className="text-3xl font-extrabold">Parent Guides</h1>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
            Free, evidence-based guides to help you make the best decisions for
            your child&apos;s dental health. Written for parents, backed by
            research.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group"
            >
              <Card className="h-full border-border/50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
                <CardContent className="flex gap-4 p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
                    {guide.icon}
                  </div>
                  <div>
                    <h2 className="text-base font-bold group-hover:text-primary">
                      {guide.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      {guide.description}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Read guide
                      <svg
                        className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 to-coral/10 p-8 text-center">
          <h2 className="text-xl font-bold text-foreground">
            Looking for a Pediatric Dentist?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Find top-rated pediatric dentists near you with verified information
            and real reviews.
          </p>
          <Link
            href="/search"
            className="mt-4 inline-flex rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Search Our Directory
          </Link>
        </div>
      </div>
    </>
  );
}
