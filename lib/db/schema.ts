import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  decimal,
  smallint,
  time,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ── States ──────────────────────────────────────────────────────────────────
export const states = pgTable("states", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  abbreviation: text("abbreviation").notNull().unique(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const statesRelations = relations(states, ({ many }) => ({
  cities: many(cities),
}));

// ── Cities ──────────────────────────────────────────────────────────────────
export const cities = pgTable(
  "cities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    stateId: uuid("state_id")
      .notNull()
      .references(() => states.id),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    county: text("county"),
    latitude: decimal("latitude", { precision: 9, scale: 6 }),
    longitude: decimal("longitude", { precision: 9, scale: 6 }),
    population: integer("population"),
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),
    content: text("content"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("city_state_slug_idx").on(table.stateId, table.slug)]
);

export const citiesRelations = relations(cities, ({ one, many }) => ({
  state: one(states, { fields: [cities.stateId], references: [states.id] }),
  dentists: many(dentists),
}));

// ── Dentists ────────────────────────────────────────────────────────────────
export const dentists = pgTable(
  "dentists",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cityId: uuid("city_id")
      .notNull()
      .references(() => cities.id),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    practiceName: text("practice_name"),
    addressLine1: text("address_line1").notNull(),
    addressLine2: text("address_line2"),
    zipCode: text("zip_code").notNull(),
    phone: text("phone"),
    email: text("email"),
    website: text("website"),
    latitude: decimal("latitude", { precision: 9, scale: 6 }),
    longitude: decimal("longitude", { precision: 9, scale: 6 }),
    googlePlaceId: text("google_place_id").unique(),
    googleRating: decimal("google_rating", { precision: 2, scale: 1 }),
    googleReviewsCount: integer("google_reviews_count"),
    photoUrl: text("photo_url"),
    description: text("description"),
    isClaimed: boolean("is_claimed").default(false).notNull(),
    isPublished: boolean("is_published").default(true).notNull(),
    source: text("source").default("manual").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("dentist_city_slug_idx").on(table.cityId, table.slug),
  ]
);

export const dentistsRelations = relations(dentists, ({ one, many }) => ({
  city: one(cities, { fields: [dentists.cityId], references: [cities.id] }),
  specialties: many(dentistSpecialties),
  hours: many(hours),
}));

// ── Specialties ─────────────────────────────────────────────────────────────
export const specialties = pgTable("specialties", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const specialtiesRelations = relations(specialties, ({ many }) => ({
  dentists: many(dentistSpecialties),
}));

// ── Dentist ↔ Specialties (M:N) ────────────────────────────────────────────
export const dentistSpecialties = pgTable(
  "dentist_specialties",
  {
    dentistId: uuid("dentist_id")
      .notNull()
      .references(() => dentists.id),
    specialtyId: uuid("specialty_id")
      .notNull()
      .references(() => specialties.id),
  },
  (table) => [primaryKey({ columns: [table.dentistId, table.specialtyId] })]
);

export const dentistSpecialtiesRelations = relations(
  dentistSpecialties,
  ({ one }) => ({
    dentist: one(dentists, {
      fields: [dentistSpecialties.dentistId],
      references: [dentists.id],
    }),
    specialty: one(specialties, {
      fields: [dentistSpecialties.specialtyId],
      references: [specialties.id],
    }),
  })
);

// ── Hours ───────────────────────────────────────────────────────────────────
export const hours = pgTable("hours", {
  id: uuid("id").defaultRandom().primaryKey(),
  dentistId: uuid("dentist_id")
    .notNull()
    .references(() => dentists.id),
  dayOfWeek: smallint("day_of_week").notNull(), // 0=Sun, 6=Sat
  openTime: time("open_time"),
  closeTime: time("close_time"),
  isClosed: boolean("is_closed").default(false).notNull(),
});

export const hoursRelations = relations(hours, ({ one }) => ({
  dentist: one(dentists, {
    fields: [hours.dentistId],
    references: [dentists.id],
  }),
}));
