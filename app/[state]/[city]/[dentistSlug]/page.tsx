import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getDentistBySlug } from "@/lib/queries/dentists";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { DentistHours } from "@/components/dentist/dentist-hours";
import { StarRating } from "@/components/dentist/star-rating";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPhone } from "@/lib/utils";
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
} from "@/components/seo/json-ld";

interface Props {
  params: Promise<{ state: string; city: string; dentistSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state, city, dentistSlug } = await params;
  const dentist = await getDentistBySlug(state, city, dentistSlug);
  if (!dentist) return {};

  const name = dentist.practiceName ?? dentist.name;
  return {
    title: `${name} - Pediatric Dentist in ${dentist.city.name}, ${dentist.city.state.abbreviation}`,
    description: `${name} is a pediatric dentist in ${dentist.city.name}, ${dentist.city.state.name}. View hours, contact info, and ratings.`,
  };
}

export default async function DentistProfilePage({ params }: Props) {
  const { state: stateSlug, city: citySlug, dentistSlug } = await params;
  const dentist = await getDentistBySlug(stateSlug, citySlug, dentistSlug);
  if (!dentist) notFound();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";
  const pageUrl = `${siteUrl}/${stateSlug}/${citySlug}/${dentistSlug}`;
  const rating = dentist.googleRating
    ? parseFloat(dentist.googleRating)
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          {
            name: dentist.city.state.name,
            url: `${siteUrl}/${dentist.city.state.slug}`,
          },
          {
            name: dentist.city.name,
            url: `${siteUrl}/${dentist.city.state.slug}/${dentist.city.slug}`,
          },
          {
            name: dentist.practiceName ?? dentist.name,
            url: pageUrl,
          },
        ])}
      />
      <JsonLd
        data={buildLocalBusinessSchema({
          name: dentist.name,
          practiceName: dentist.practiceName,
          addressLine1: dentist.addressLine1,
          cityName: dentist.city.name,
          stateAbbreviation: dentist.city.state.abbreviation,
          zipCode: dentist.zipCode,
          phone: dentist.phone,
          website: dentist.website,
          latitude: dentist.latitude,
          longitude: dentist.longitude,
          googleRating: dentist.googleRating,
          googleReviewsCount: dentist.googleReviewsCount,
          url: pageUrl,
        })}
      />

      <Breadcrumbs
        items={[
          {
            label: dentist.city.state.name,
            href: `/${dentist.city.state.slug}`,
          },
          {
            label: dentist.city.name,
            href: `/${dentist.city.state.slug}/${dentist.city.slug}`,
          },
          { label: dentist.practiceName ?? dentist.name },
        ]}
      />

      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold">
              {dentist.practiceName ?? dentist.name}
            </h1>
            {dentist.practiceName && dentist.practiceName !== dentist.name && (
              <p className="mt-1 text-lg text-muted-foreground">
                {dentist.name}
              </p>
            )}
            {dentist.isClaimed && (
              <Badge className="mt-3 border-0 bg-mint text-mint-foreground font-semibold">
                Verified Practice
              </Badge>
            )}
          </div>
          {rating !== null && (
            <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">
              <StarRating rating={rating} />
              <span className="text-lg font-extrabold">
                {rating.toFixed(1)}
              </span>
              {dentist.googleReviewsCount != null && (
                <span className="text-sm text-muted-foreground">
                  ({dentist.googleReviewsCount} reviews)
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-8 lg:col-span-2">
          {dentist.description && (
            <div>
              <h2 className="mb-3 text-lg font-bold">About</h2>
              <p className="leading-relaxed text-muted-foreground">
                {dentist.description}
              </p>
            </div>
          )}

          {dentist.specialties.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold">Specialties</h2>
              <div className="flex flex-wrap gap-2">
                {dentist.specialties.map((ds) => (
                  <Badge
                    key={ds.specialty.id}
                    variant="outline"
                    className="rounded-full border-primary/20 bg-primary/5 font-semibold text-primary"
                  >
                    {ds.specialty.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Map */}
          {dentist.latitude && dentist.longitude && (
            <div>
              <h2 className="mb-3 text-lg font-bold">Location</h2>
              {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
                <div className="aspect-video overflow-hidden rounded-2xl border bg-muted">
                  <iframe
                    title={`Map of ${dentist.practiceName ?? dentist.name}`}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(
                      `${dentist.addressLine1}, ${dentist.city.name}, ${dentist.city.state.abbreviation} ${dentist.zipCode}`
                    )}`}
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-2xl border bg-muted/50 text-sm text-muted-foreground">
                  <div className="text-center">
                    <div className="mb-2 text-2xl">📍</div>
                    <p>
                      {dentist.addressLine1}, {dentist.city.name},{" "}
                      {dentist.city.state.abbreviation} {dentist.zipCode}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="overflow-hidden border-border/50">
            <div className="h-1.5 bg-gradient-to-r from-primary to-coral" />
            <CardContent className="space-y-4 p-5">
              <h2 className="text-lg font-bold">Contact Information</h2>
              <div className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Address
                    </span>
                    <p className="font-semibold">
                      {dentist.addressLine1}
                      {dentist.addressLine2 && <br />}
                      {dentist.addressLine2}
                      <br />
                      {dentist.city.name}, {dentist.city.state.abbreviation}{" "}
                      {dentist.zipCode}
                    </p>
                  </div>
                </div>
                {dentist.phone && (
                  <div className="flex gap-3">
                    <svg
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                    </svg>
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">
                        Phone
                      </span>
                      <p className="font-semibold">
                        <a
                          href={`tel:${dentist.phone.replace(/\D/g, "")}`}
                          className="text-primary hover:underline"
                        >
                          {formatPhone(dentist.phone)}
                        </a>
                      </p>
                    </div>
                  </div>
                )}
                {dentist.website && (
                  <div className="flex gap-3">
                    <svg
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-2.003 2H8.032c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.497-.623.737-1.182.389-.907.673-2.142.766-3.556zm1.166 4.118c.454-1.147.748-2.572.837-4.118h1.946a6.004 6.004 0 01-2.783 4.118zm-6.268 0C6.412 13.97 6.118 12.546 6.03 11H4.083a6.004 6.004 0 002.783 4.118z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">
                        Website
                      </span>
                      <p className="font-semibold">
                        <a
                          href={dentist.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          Visit Website
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-border/50">
            <div className="h-1.5 bg-gradient-to-r from-coral to-sunshine" />
            <CardContent className="p-5">
              <DentistHours hours={dentist.hours} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Back link */}
      <div className="mt-10">
        <Link
          href={`/${dentist.city.state.slug}/${dentist.city.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
              clipRule="evenodd"
            />
          </svg>
          All dentists in {dentist.city.name},{" "}
          {dentist.city.state.abbreviation}
        </Link>
      </div>

      {/* Google attribution */}
      <p className="mt-8 text-center text-xs text-muted-foreground">
        Listing data powered by Google. Ratings and reviews from Google Maps.
      </p>
    </div>
  );
}
