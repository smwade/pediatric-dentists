import Link from "next/link";
import { getTopCities } from "@/lib/queries/cities";
import { getStatesWithCityCounts } from "@/lib/queries/states";
import { Card, CardContent } from "@/components/ui/card";

export default async function HomePage() {
  const [topCities, statesData] = await Promise.all([
    getTopCities(12),
    getStatesWithCityCounts(),
  ]);

  const statesWithDentists = statesData.filter((s) => s.dentistCount > 0);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/70 px-4 py-24 text-center sm:py-32">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-coral/20 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-mint/20 blur-3xl" />
          <div className="absolute top-16 right-[12%] text-7xl opacity-10 animate-float select-none">
            🦷
          </div>
          <div className="absolute bottom-20 left-[8%] text-5xl opacity-10 animate-float-delayed select-none">
            ✨
          </div>
          <div className="absolute top-1/2 right-[25%] text-4xl opacity-[0.07] animate-float-delayed select-none">
            😁
          </div>
        </div>

        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold text-white/90 backdrop-blur-sm">
            <span>🦷</span> Trusted by families nationwide
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Happy Smiles Start with the{" "}
            <span className="text-sunshine">Right Dentist</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg font-medium text-white/75">
            Find top-rated pediatric dentists who make dental visits fun.
            Compare reviews, check hours, and book with confidence.
          </p>
          <div className="mx-auto mt-10 max-w-lg">
            <form
              action="/search"
              className="flex gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/10"
            >
              <input
                type="text"
                name="q"
                placeholder="City, zip code, or dentist name..."
                className="flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-coral px-8 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-coral/90 hover:shadow-lg"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Top Cities */}
      {topCities.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-extrabold">Popular Cities</h2>
            <p className="mt-2 text-muted-foreground">
              Browse pediatric dentists in these top locations
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {topCities.map((city) => (
              <Link
                key={`${city.stateSlug}-${city.slug}`}
                href={`/${city.stateSlug}/${city.slug}`}
              >
                <Card className="group border-border/50 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                  <CardContent className="p-5">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-lg transition-colors group-hover:bg-primary/20">
                      📍
                    </div>
                    <h3 className="font-bold text-foreground">
                      {city.name}, {city.stateAbbreviation}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {city.dentistCount} pediatric dentist
                      {city.dentistCount !== 1 ? "s" : ""}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* All States */}
      {statesWithDentists.length > 0 && (
        <section className="bg-muted/40 px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-extrabold">Browse by State</h2>
              <p className="mt-2 text-muted-foreground">
                Find pediatric dentists across the country
              </p>
            </div>
            <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {statesWithDentists.map((state) => (
                <Link
                  key={state.slug}
                  href={`/${state.slug}`}
                  className="flex items-baseline justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-primary/5"
                >
                  <span className="font-semibold">{state.name}</span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {state.dentistCount}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trust Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-extrabold">
            Why Families Choose Us
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
            We make finding the right pediatric dentist simple and stress-free
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <div className="rounded-2xl bg-mint/30 p-6 transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                ✅
              </div>
              <h3 className="font-bold">Verified Info</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Up-to-date practice details, hours, and contact information you
                can rely on.
              </p>
            </div>
            <div className="rounded-2xl bg-sunshine/20 p-6 transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                ⭐
              </div>
              <h3 className="font-bold">Real Reviews</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Google ratings from real families to help you choose the best
                fit.
              </p>
            </div>
            <div className="rounded-2xl bg-primary/5 p-6 transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                📍
              </div>
              <h3 className="font-bold">Near You</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Search by city or zip code to find pediatric dentists in your
                neighborhood.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
