import { db } from "@/lib/db";
import { dentists, cities, states, hours } from "@/lib/db/schema";
import { eq, and, asc, desc } from "drizzle-orm";

export async function getDentistsByCity(cityId: string) {
  return db.query.dentists.findMany({
    where: and(eq(dentists.cityId, cityId), eq(dentists.isPublished, true)),
    orderBy: [desc(dentists.googleRating), asc(dentists.name)],
    with: {
      hours: {
        orderBy: [asc(hours.dayOfWeek)],
      },
      specialties: {
        with: { specialty: true },
      },
    },
  });
}

export async function getDentistBySlug(
  stateSlug: string,
  citySlug: string,
  dentistSlug: string
) {
  const city = await db
    .select({ id: cities.id })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(eq(states.slug, stateSlug), eq(cities.slug, citySlug)))
    .limit(1)
    .then((rows) => rows[0] ?? null);

  if (!city) return null;

  return db.query.dentists.findFirst({
    where: and(eq(dentists.cityId, city.id), eq(dentists.slug, dentistSlug)),
    with: {
      city: {
        with: { state: true },
      },
      hours: {
        orderBy: [asc(hours.dayOfWeek)],
      },
      specialties: {
        with: { specialty: true },
      },
    },
  });
}

export async function getAllDentistSlugs() {
  return db
    .select({
      dentistSlug: dentists.slug,
      citySlug: cities.slug,
      stateSlug: states.slug,
    })
    .from(dentists)
    .innerJoin(cities, eq(dentists.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(eq(dentists.isPublished, true));
}
