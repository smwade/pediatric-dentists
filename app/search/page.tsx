import type { Metadata } from "next";
import { db } from "@/lib/db";
import { dentists, cities, states } from "@/lib/db/schema";
import { eq, and, or, ilike } from "drizzle-orm";
import { DentistCard } from "@/components/dentist/dentist-card";

export const metadata: Metadata = {
  title: "Search Pediatric Dentists",
};

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;

  let results: Array<{
    id: string;
    name: string;
    practiceName: string | null;
    addressLine1: string;
    zipCode: string;
    phone: string | null;
    googleRating: string | null;
    googleReviewsCount: number | null;
    slug: string;
    isClaimed: boolean;
    citySlug: string;
    stateSlug: string;
  }> = [];

  if (q && q.trim().length > 0) {
    const term = `%${q.trim()}%`;
    results = await db
      .select({
        id: dentists.id,
        name: dentists.name,
        practiceName: dentists.practiceName,
        addressLine1: dentists.addressLine1,
        zipCode: dentists.zipCode,
        phone: dentists.phone,
        googleRating: dentists.googleRating,
        googleReviewsCount: dentists.googleReviewsCount,
        slug: dentists.slug,
        isClaimed: dentists.isClaimed,
        citySlug: cities.slug,
        stateSlug: states.slug,
      })
      .from(dentists)
      .innerJoin(cities, eq(dentists.cityId, cities.id))
      .innerJoin(states, eq(cities.stateId, states.id))
      .where(
        and(
          eq(dentists.isPublished, true),
          or(
            ilike(dentists.name, term),
            ilike(dentists.practiceName, term),
            ilike(cities.name, term),
            ilike(dentists.zipCode, term)
          )
        )
      )
      .limit(50);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Search Results</h1>
      {q && (
        <p className="mt-2 text-muted-foreground">
          {results.length} result{results.length !== 1 ? "s" : ""} for &quot;{q}
          &quot;
        </p>
      )}

      <form action="/search" className="mt-8 flex gap-2">
        <div className="flex flex-1 gap-2 rounded-2xl border border-border/60 bg-white p-2 shadow-sm transition-shadow focus-within:shadow-md focus-within:ring-2 focus-within:ring-primary/20">
          <input
            type="text"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search by city, zip code, or dentist name..."
            className="flex-1 rounded-xl bg-transparent px-3 py-2 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-coral px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-coral/90"
          >
            Search
          </button>
        </div>
      </form>

      <div className="mt-8 space-y-4">
        {results.map((d) => (
          <DentistCard
            key={d.id}
            name={d.name}
            practiceName={d.practiceName}
            addressLine1={d.addressLine1}
            zipCode={d.zipCode}
            phone={d.phone}
            googleRating={d.googleRating}
            googleReviewsCount={d.googleReviewsCount}
            slug={d.slug}
            citySlug={d.citySlug}
            stateSlug={d.stateSlug}
            isClaimed={d.isClaimed}
          />
        ))}
      </div>

      {q && results.length === 0 && (
        <div className="mt-12 rounded-2xl bg-muted/50 p-12 text-center">
          <div className="mx-auto mb-3 text-4xl">🔍</div>
          <p className="text-lg font-semibold">No dentists found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different city, zip code, or dentist name.
          </p>
        </div>
      )}
    </div>
  );
}
