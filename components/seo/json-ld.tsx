interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildLocalBusinessSchema(dentist: {
  name: string;
  practiceName: string | null;
  addressLine1: string;
  cityName: string;
  stateAbbreviation: string;
  zipCode: string;
  phone: string | null;
  website: string | null;
  latitude: string | null;
  longitude: string | null;
  googleRating: string | null;
  googleReviewsCount: number | null;
  url: string;
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: dentist.practiceName ?? dentist.name,
    url: dentist.url,
    address: {
      "@type": "PostalAddress",
      streetAddress: dentist.addressLine1,
      addressLocality: dentist.cityName,
      addressRegion: dentist.stateAbbreviation,
      postalCode: dentist.zipCode,
    },
    medicalSpecialty: "Pediatric Dentistry",
  };

  if (dentist.phone) schema.telephone = dentist.phone;
  if (dentist.website) schema.sameAs = dentist.website;
  if (dentist.latitude && dentist.longitude) {
    schema.geo = {
      "@type": "GeoCoordinates",
      latitude: parseFloat(dentist.latitude),
      longitude: parseFloat(dentist.longitude),
    };
  }
  if (dentist.googleRating) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: parseFloat(dentist.googleRating),
      bestRating: 5,
      ratingCount: dentist.googleReviewsCount ?? 1,
    };
  }

  return schema;
}

export function buildItemListSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function buildArticleSchema(article: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: article.url,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    publisher: {
      "@type": "Organization",
      name: "PediatricDentists.com",
      url: "https://pediatricdentists.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": article.url,
    },
  };
}

export function buildFAQSchema(
  faqs: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
