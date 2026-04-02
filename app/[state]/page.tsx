import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getStateBySlug, getAllStates } from "@/lib/queries/states";
import { getCitiesByState } from "@/lib/queries/cities";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import {
  JsonLd,
  buildBreadcrumbSchema,
} from "@/components/seo/json-ld";

interface Props {
  params: Promise<{ state: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state: stateSlug } = await params;
  const state = await getStateBySlug(stateSlug);
  if (!state) return {};
  return {
    title: `Pediatric Dentists in ${state.name}`,
    description: `Find top-rated pediatric dentists in ${state.name}. Browse cities, compare children's dentists, and read reviews.`,
  };
}

export async function generateStaticParams() {
  const states = await getAllStates();
  return states.map((s) => ({ state: s.slug }));
}

export default async function StatePage({ params }: Props) {
  const { state: stateSlug } = await params;
  const state = await getStateBySlug(stateSlug);
  if (!state) notFound();

  const cities = await getCitiesByState(stateSlug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          { name: state.name, url: `${siteUrl}/${state.slug}` },
        ])}
      />

      <Breadcrumbs items={[{ label: state.name }]} />

      <div className="mb-10 rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8">
        <h1 className="text-3xl font-extrabold">
          Pediatric Dentists in {state.name}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Browse {cities.length} {cities.length === 1 ? "city" : "cities"} with
          pediatric dentists in {state.name}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {cities.map((city) => (
          <Link key={city.slug} href={`/${stateSlug}/${city.slug}`}>
            <Card className="group border-border/50 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5">
              <CardContent className="p-5">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-base transition-colors group-hover:bg-primary/20">
                  📍
                </div>
                <h2 className="font-bold">
                  {city.name}, {city.stateAbbreviation}
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {city.dentistCount} pediatric dentist
                  {city.dentistCount !== 1 ? "s" : ""}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {cities.length === 0 && (
        <div className="mt-8 rounded-2xl bg-muted/50 p-12 text-center">
          <p className="text-lg text-muted-foreground">
            No pediatric dentists listed in {state.name} yet. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
}
