import { db } from "@/lib/db";
import { states, cities, dentists } from "@/lib/db/schema";
import { eq, sql, asc } from "drizzle-orm";

export async function getAllStates() {
  return db.query.states.findMany({
    orderBy: [asc(states.name)],
  });
}

export async function getStateBySlug(slug: string) {
  return db.query.states.findFirst({
    where: eq(states.slug, slug),
  });
}

export async function getStatesWithCityCounts() {
  return db
    .select({
      id: states.id,
      name: states.name,
      abbreviation: states.abbreviation,
      slug: states.slug,
      cityCount: sql<number>`count(distinct ${cities.id})`.as("city_count"),
      dentistCount: sql<number>`count(distinct ${dentists.id})`.as(
        "dentist_count"
      ),
    })
    .from(states)
    .leftJoin(cities, eq(cities.stateId, states.id))
    .leftJoin(dentists, eq(dentists.cityId, cities.id))
    .groupBy(states.id)
    .orderBy(asc(states.name));
}
