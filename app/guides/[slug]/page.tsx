import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import {
  JsonLd,
  buildBreadcrumbSchema,
  buildArticleSchema,
  buildFAQSchema,
} from "@/components/seo/json-ld";
import { getGuideBySlug, getGuideSlugs, guides } from "@/lib/guides";

export async function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pediatricdentists.com";
  const guideUrl = `${siteUrl}/guides/${guide.slug}`;

  const relatedGuides = guide.relatedSlugs
    .map((s) => guides.find((g) => g.slug === s))
    .filter(Boolean);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          { name: "Parent Guides", url: `${siteUrl}/guides` },
          { name: guide.title, url: guideUrl },
        ])}
      />
      <JsonLd
        data={buildArticleSchema({
          title: guide.title,
          description: guide.metaDescription,
          url: guideUrl,
          datePublished: guide.lastUpdated,
          dateModified: guide.lastUpdated,
        })}
      />
      {guide.faqs.length > 0 && (
        <JsonLd data={buildFAQSchema(guide.faqs)} />
      )}

      <article className="mx-auto max-w-3xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "Parent Guides", href: "/guides" },
            { label: guide.title },
          ]}
        />

        {/* Hero */}
        <header className="mb-10 rounded-2xl bg-gradient-to-r from-primary/10 to-mint/30 p-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 text-2xl shadow-sm">
              {guide.icon}
            </span>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <time dateTime={guide.lastUpdated}>
                Updated{" "}
                {new Date(guide.lastUpdated).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </time>
              <span aria-hidden="true">&middot;</span>
              <span>{guide.readTime}</span>
            </div>
          </div>
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            {guide.description}
          </p>
        </header>

        {/* Table of Contents */}
        <nav
          aria-label="Table of contents"
          className="mb-10 rounded-xl border border-border/50 bg-card p-6"
        >
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            In This Guide
          </h2>
          <ol className="space-y-1.5">
            {guide.sections.map((section, i) => (
              <li key={i}>
                <a
                  href={`#section-${i}`}
                  className="text-sm text-primary hover:underline"
                >
                  {section.heading}
                </a>
              </li>
            ))}
            {guide.faqs.length > 0 && (
              <li>
                <a
                  href="#faq"
                  className="text-sm text-primary hover:underline"
                >
                  Frequently Asked Questions
                </a>
              </li>
            )}
          </ol>
        </nav>

        {/* Article Content */}
        <div className="space-y-10">
          {guide.sections.map((section, i) => (
            <section key={i} id={`section-${i}`}>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                {section.heading}
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                {section.content}
              </p>
              {section.items && (
                <ul className="mt-4 space-y-2">
                  {section.items.map((item, j) => (
                    <li
                      key={j}
                      className="flex gap-3 text-muted-foreground leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 to-coral/10 p-8 text-center">
          <h2 className="text-xl font-bold text-foreground">
            Ready to Find a Pediatric Dentist?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Search our directory of trusted pediatric dentists in your area.
          </p>
          <Link
            href="/search"
            className="mt-4 inline-flex rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Find a Pediatric Dentist Near You
          </Link>
        </div>

        {/* FAQs */}
        {guide.faqs.length > 0 && (
          <section id="faq" className="mt-12">
            <h2 className="mb-6 text-xl font-bold text-foreground">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {guide.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border/50 bg-card p-6"
                >
                  <h3 className="font-bold text-foreground">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sources */}
        {guide.sources.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Sources
            </h2>
            <ul className="space-y-2">
              {guide.sources.map((source, i) => (
                <li key={i} className="text-sm text-muted-foreground">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-primary/30 underline-offset-2 transition-colors hover:text-primary"
                  >
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Related Guides */}
        {relatedGuides.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-lg font-bold text-foreground">
              Related Guides
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedGuides.map(
                (related) =>
                  related && (
                    <Link
                      key={related.slug}
                      href={`/guides/${related.slug}`}
                      className="group rounded-xl border border-border/50 bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <span className="text-2xl">{related.icon}</span>
                      <h3 className="mt-2 text-sm font-bold text-foreground group-hover:text-primary">
                        {related.title}
                      </h3>
                    </Link>
                  )
              )}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
