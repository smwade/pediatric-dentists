/**
 * Seed CLI — populate the database with pediatric dentist data.
 *
 * Usage:
 *   npx tsx scripts/seed.ts google --state TX --city Austin
 *   npx tsx scripts/seed.ts manual --file data/dentists.json
 *   npx tsx scripts/seed.ts specialties
 */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { program } from "commander";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, and } from "drizzle-orm";
import * as schema from "../lib/db/schema";
import {
  US_STATES,
  STATE_ABBREV_TO_SLUG,
  DEFAULT_SPECIALTIES,
} from "../lib/constants";
import { readFileSync } from "fs";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle({ client: sql, schema });

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Ensure state exists ─────────────────────────────────────────────────────
async function ensureState(abbreviation: string) {
  const slug = STATE_ABBREV_TO_SLUG[abbreviation.toUpperCase()];
  if (!slug) throw new Error(`Unknown state abbreviation: ${abbreviation}`);
  const stateData = US_STATES[slug];

  const existing = await db.query.states.findFirst({
    where: eq(schema.states.slug, slug),
  });
  if (existing) return existing;

  const [created] = await db
    .insert(schema.states)
    .values({
      name: stateData.name,
      abbreviation: stateData.abbreviation,
      slug,
    })
    .returning();
  console.log(`  ✓ Created state: ${stateData.name}`);
  return created;
}

// ── Ensure city exists ──────────────────────────────────────────────────────
async function ensureCity(
  stateId: string,
  cityName: string,
  lat?: number,
  lng?: number
) {
  const citySlug = slugify(cityName);

  const existing = await db.query.cities.findFirst({
    where: and(
      eq(schema.cities.stateId, stateId),
      eq(schema.cities.slug, citySlug)
    ),
  });
  if (existing) return existing;

  const [created] = await db
    .insert(schema.cities)
    .values({
      stateId,
      name: cityName,
      slug: citySlug,
      latitude: lat?.toString(),
      longitude: lng?.toString(),
    })
    .returning();
  console.log(`  ✓ Created city: ${cityName}`);
  return created;
}

// ── Google Places API seeding ───────────────────────────────────────────────
interface GooglePlace {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: { location: { lat: number; lng: number } };
  rating?: number;
  user_ratings_total?: number;
  formatted_phone_number?: string;
  website?: string;
  opening_hours?: {
    periods?: Array<{
      open: { day: number; time: string };
      close?: { day: number; time: string };
    }>;
  };
  photos?: Array<{ photo_reference: string }>;
}

async function searchGooglePlaces(
  query: string,
  apiKey: string
): Promise<GooglePlace[]> {
  const allResults: GooglePlace[] = [];
  let nextPageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      query,
      key: apiKey,
      type: "dentist",
    });
    if (nextPageToken) params.set("pagetoken", nextPageToken);

    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/textsearch/json?${params}`
    );
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error(`Google Places API error: ${data.status}`, data.error_message);
      break;
    }

    allResults.push(...(data.results ?? []));
    nextPageToken = data.next_page_token;

    // Google requires a short delay before using next_page_token
    if (nextPageToken) await new Promise((r) => setTimeout(r, 2000));
  } while (nextPageToken);

  return allResults;
}

async function getPlaceDetails(
  placeId: string,
  apiKey: string
): Promise<GooglePlace | null> {
  const params = new URLSearchParams({
    place_id: placeId,
    key: apiKey,
    fields:
      "place_id,name,formatted_address,geometry,rating,user_ratings_total,formatted_phone_number,website,opening_hours,photos",
  });

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?${params}`
  );
  const data = await res.json();

  if (data.status !== "OK") {
    console.error(`Place details error for ${placeId}: ${data.status}`);
    return null;
  }

  return data.result;
}

function parseGoogleTime(time: string): string {
  // Google returns "0900" → "09:00"
  return `${time.slice(0, 2)}:${time.slice(2)}`;
}

async function seedFromGoogle(stateAbbrev: string, cityName: string) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    console.error("Error: GOOGLE_PLACES_API_KEY not set in .env.local");
    process.exit(1);
  }

  console.log(`\nSeeding pediatric dentists in ${cityName}, ${stateAbbrev}...`);

  const state = await ensureState(stateAbbrev);
  const query = `pediatric dentist in ${cityName} ${stateAbbrev}`;
  const places = await searchGooglePlaces(query, apiKey);

  console.log(`  Found ${places.length} results from Google Places`);

  let added = 0;
  let skipped = 0;

  for (const place of places) {
    // Check if already exists
    const existing = await db.query.dentists.findFirst({
      where: eq(schema.dentists.googlePlaceId, place.place_id),
    });
    if (existing) {
      skipped++;
      continue;
    }

    // Get detailed info
    const details = await getPlaceDetails(place.place_id, apiKey);
    if (!details) continue;

    // Parse city from address (format: "123 Main St, City, ST 12345, USA")
    const addressParts = (
      details.formatted_address ?? place.formatted_address
    ).split(", ");
    const detectedCity =
      addressParts.length >= 3
        ? addressParts[addressParts.length - 3]
        : cityName;

    const city = await ensureCity(
      state.id,
      detectedCity,
      details.geometry?.location?.lat ?? place.geometry.location.lat,
      details.geometry?.location?.lng ?? place.geometry.location.lng
    );

    const dentistSlug = slugify(details.name ?? place.name);
    const addressLine1 = addressParts[0] ?? "";
    const zipMatch = (
      details.formatted_address ?? place.formatted_address
    ).match(/\b\d{5}\b/);
    const zipCode = zipMatch ? zipMatch[0] : "00000";

    const photoUrl = details.photos?.[0]?.photo_reference
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${details.photos[0].photo_reference}&key=${apiKey}`
      : null;

    const [dentist] = await db
      .insert(schema.dentists)
      .values({
        cityId: city.id,
        name: details.name ?? place.name,
        slug: dentistSlug,
        practiceName: details.name ?? place.name,
        addressLine1,
        zipCode,
        phone: details.formatted_phone_number ?? null,
        website: details.website ?? null,
        latitude: (
          details.geometry?.location?.lat ?? place.geometry.location.lat
        ).toString(),
        longitude: (
          details.geometry?.location?.lng ?? place.geometry.location.lng
        ).toString(),
        googlePlaceId: place.place_id,
        googleRating: details.rating?.toString() ?? null,
        googleReviewsCount: details.user_ratings_total ?? null,
        photoUrl,
        source: "google",
      })
      .onConflictDoNothing()
      .returning();

    if (!dentist) {
      skipped++;
      continue;
    }

    // Insert hours if available
    if (details.opening_hours?.periods) {
      for (const period of details.opening_hours.periods) {
        await db.insert(schema.hours).values({
          dentistId: dentist.id,
          dayOfWeek: period.open.day,
          openTime: parseGoogleTime(period.open.time),
          closeTime: period.close
            ? parseGoogleTime(period.close.time)
            : "23:59",
          isClosed: false,
        });
      }
    }

    added++;
    console.log(`  + ${dentist.name}`);
  }

  console.log(
    `\nDone: ${added} added, ${skipped} skipped (already exist)`
  );
}

// ── Manual JSON seeding ─────────────────────────────────────────────────────
interface ManualDentist {
  name: string;
  practiceName?: string;
  address: string;
  city: string;
  state: string; // abbreviation
  zipCode: string;
  phone?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
}

async function seedFromFile(filePath: string) {
  const raw = readFileSync(filePath, "utf-8");
  const entries: ManualDentist[] = JSON.parse(raw);

  console.log(`\nSeeding ${entries.length} dentists from ${filePath}...`);

  let added = 0;
  for (const entry of entries) {
    const state = await ensureState(entry.state);
    const city = await ensureCity(
      state.id,
      entry.city,
      entry.latitude,
      entry.longitude
    );

    const dentistSlug = slugify(entry.name);

    await db
      .insert(schema.dentists)
      .values({
        cityId: city.id,
        name: entry.name,
        slug: dentistSlug,
        practiceName: entry.practiceName ?? entry.name,
        addressLine1: entry.address,
        zipCode: entry.zipCode,
        phone: entry.phone ?? null,
        website: entry.website ?? null,
        latitude: entry.latitude?.toString() ?? null,
        longitude: entry.longitude?.toString() ?? null,
        description: entry.description ?? null,
        source: "manual",
      })
      .onConflictDoNothing();

    added++;
    console.log(`  + ${entry.name}`);
  }

  console.log(`\nDone: ${added} dentists seeded.`);
}

// ── Seed specialties ────────────────────────────────────────────────────────
async function seedSpecialties() {
  console.log("\nSeeding specialties...");
  for (const name of DEFAULT_SPECIALTIES) {
    await db
      .insert(schema.specialties)
      .values({ name, slug: slugify(name) })
      .onConflictDoNothing();
    console.log(`  ✓ ${name}`);
  }
  console.log("Done.");
}

// ── CLI ─────────────────────────────────────────────────────────────────────
program
  .name("seed")
  .description("Seed pediatric dentist data into the database");

program
  .command("google")
  .description("Seed from Google Places API")
  .requiredOption("--state <abbreviation>", "State abbreviation (e.g., TX)")
  .requiredOption("--city <name>", "City name (e.g., Austin)")
  .action(async (opts) => {
    await seedFromGoogle(opts.state, opts.city);
  });

program
  .command("manual")
  .description("Seed from a JSON file")
  .requiredOption("--file <path>", "Path to JSON file")
  .action(async (opts) => {
    await seedFromFile(opts.file);
  });

program
  .command("specialties")
  .description("Seed default specialties")
  .action(async () => {
    await seedSpecialties();
  });

program.parse();
