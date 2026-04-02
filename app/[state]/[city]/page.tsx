import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCityBySlug } from "@/lib/queries/cities";
import { getDentistsByCity } from "@/lib/queries/dentists";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { DentistCard } from "@/components/dentist/dentist-card";
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildItemListSchema,
} from "@/components/seo/json-ld";

interface Props {
  params: Promise<{ state: string; city: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state: stateSlug, city: citySlug } = await params;
  const city = await getCityBySlug(stateSlug, citySlug);
  if (!city) return {};

  const title =
    city.metaTitle ??
    `Best Pediatric Dentists in ${city.name}, ${city.stateAbbreviation}`;
  const description =
    city.metaDescription ??
    `Find top-rated pediatric dentists in ${city.name}, ${city.stateName}. Compare children's dentists, read reviews, and book appointments.`;

  return { title, description };
}

export default async function CityPage({ params }: Props) {
  const { state: stateSlug, city: citySlug } = await params;
  const city = await getCityBySlug(stateSlug, citySlug);
  if (!city) notFound();

  const dentistsList = await getDentistsByCity(city.id);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          {
            name: city.stateName,
            url: `${siteUrl}/${city.stateSlug}`,
          },
          {
            name: city.name,
            url: `${siteUrl}/${city.stateSlug}/${city.slug}`,
          },
        ])}
      />
      {dentistsList.length > 0 && (
        <JsonLd
          data={buildItemListSchema(
            dentistsList.map((d) => ({
              name: d.practiceName ?? d.name,
              url: `${siteUrl}/${city.stateSlug}/${city.slug}/${d.slug}`,
            }))
          )}
        />
      )}

      <Breadcrumbs
        items={[
          { label: city.stateName, href: `/${city.stateSlug}` },
          { label: city.name },
        ]}
      />

      <div className="mb-10 rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8">
        <h1 className="text-3xl font-extrabold">
          Pediatric Dentists in {city.name}, {city.stateAbbreviation}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {dentistsList.length} pediatric dentist
          {dentistsList.length !== 1 ? "s" : ""} found in {city.name},{" "}
          {city.stateName}.
        </p>
      </div>

      <div className="space-y-4">
        {dentistsList.map((dentist) => (
          <DentistCard
            key={dentist.id}
            name={dentist.name}
            practiceName={dentist.practiceName}
            addressLine1={dentist.addressLine1}
            zipCode={dentist.zipCode}
            phone={dentist.phone}
            googleRating={dentist.googleRating}
            googleReviewsCount={dentist.googleReviewsCount}
            slug={dentist.slug}
            citySlug={city.slug}
            stateSlug={city.stateSlug}
            isClaimed={dentist.isClaimed}
          />
        ))}
      </div>

      {dentistsList.length === 0 && (
        <div className="mt-8 rounded-2xl bg-muted/50 p-12 text-center">
          <div className="mx-auto mb-3 text-4xl">🦷</div>
          <p className="text-lg text-muted-foreground">
            No pediatric dentists listed in {city.name} yet. Check back soon!
          </p>
        </div>
      )}

      {/* Google attribution */}
      <p className="mt-12 text-center text-xs text-muted-foreground">
        Listing data powered by Google. Ratings and reviews from Google Maps.
      </p>
    </div>
  );
}
