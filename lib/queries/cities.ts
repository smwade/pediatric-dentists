import { db } from "@/lib/db";
import { cities, states, dentists } from "@/lib/db/schema";
import { eq, sql, and, asc, desc } from "drizzle-orm";

export async function getCitiesByState(stateSlug: string) {
  return db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      stateSlug: states.slug,
      stateAbbreviation: states.abbreviation,
      dentistCount: sql<number>`count(${dentists.id})`.as("dentist_count"),
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .leftJoin(
      dentists,
      and(eq(dentists.cityId, cities.id), eq(dentists.isPublished, true))
    )
    .where(eq(states.slug, stateSlug))
    .groupBy(cities.id, states.slug, states.abbreviation)
    .having(sql`count(${dentists.id}) > 0`)
    .orderBy(desc(sql`count(${dentists.id})`), asc(cities.name));
}

export async function getCityBySlug(stateSlug: string, citySlug: string) {
  return db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      county: cities.county,
      latitude: cities.latitude,
      longitude: cities.longitude,
      population: cities.population,
      metaTitle: cities.metaTitle,
      metaDescription: cities.metaDescription,
      content: cities.content,
      stateName: states.name,
      stateSlug: states.slug,
      stateAbbreviation: states.abbreviation,
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(eq(states.slug, stateSlug), eq(cities.slug, citySlug)))
    .limit(1)
    .then((rows) => rows[0] ?? null);
}

export async function getNearbyCities(
  stateId: string,
  cityId: string,
  lat: string,
  lng: string,
  limit = 8
) {
  return db
    .select({
      name: cities.name,
      slug: cities.slug,
      stateSlug: states.slug,
      dentistCount: sql<number>`count(${dentists.id})`.as("dentist_count"),
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .innerJoin(
      dentists,
      and(eq(dentists.cityId, cities.id), eq(dentists.isPublished, true))
    )
    .where(
      and(
        eq(cities.stateId, stateId),
        sql`${cities.id} != ${cityId}`,
        sql`abs(${cities.latitude}::numeric - ${lat}::numeric) < 0.5`,
        sql`abs(${cities.longitude}::numeric - ${lng}::numeric) < 0.5`
      )
    )
    .groupBy(cities.id, states.slug)
    .orderBy(desc(sql`count(${dentists.id})`))
    .limit(limit);
}

export async function getTopCities(limit = 12) {
  return db
    .select({
      name: cities.name,
      slug: cities.slug,
      stateSlug: states.slug,
      stateAbbreviation: states.abbreviation,
      dentistCount: sql<number>`count(${dentists.id})`.as("dentist_count"),
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .innerJoin(
      dentists,
      and(eq(dentists.cityId, cities.id), eq(dentists.isPublished, true))
    )
    .groupBy(cities.id, states.slug, states.abbreviation)
    .orderBy(desc(sql`count(${dentists.id})`))
    .limit(limit);
}
