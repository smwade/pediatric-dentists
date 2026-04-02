import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { states, cities, dentists } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { guides } from "@/lib/guides";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/guides`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.3 },
  ];

  // Guide pages
  const guidePages: MetadataRoute.Sitemap = guides.map((g) => ({
    url: `${siteUrl}/guides/${g.slug}`,
    lastModified: new Date(g.lastUpdated),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // State pages
  const allStates = await db.select({ slug: states.slug }).from(states);
  const statePages: MetadataRoute.Sitemap = allStates.map((s) => ({
    url: `${siteUrl}/${s.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // City pages
  const allCities = await db
    .select({ citySlug: cities.slug, stateSlug: states.slug })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id));
  const cityPages: MetadataRoute.Sitemap = allCities.map((c) => ({
    url: `${siteUrl}/${c.stateSlug}/${c.citySlug}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  // Dentist pages
  const allDentists = await db
    .select({
      dentistSlug: dentists.slug,
      citySlug: cities.slug,
      stateSlug: states.slug,
    })
    .from(dentists)
    .innerJoin(cities, eq(dentists.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(eq(dentists.isPublished, true));
  const dentistPages: MetadataRoute.Sitemap = allDentists.map((d) => ({
    url: `${siteUrl}/${d.stateSlug}/${d.citySlug}/${d.dentistSlug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...guidePages, ...statePages, ...cityPages, ...dentistPages];
}
