import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "./star-rating";
import { formatPhone } from "@/lib/utils";

interface DentistCardProps {
  name: string;
  practiceName: string | null;
  addressLine1: string;
  zipCode: string;
  phone: string | null;
  googleRating: string | null;
  googleReviewsCount: number | null;
  slug: string;
  citySlug: string;
  stateSlug: string;
  isClaimed: boolean;
}

export function DentistCard({
  name,
  practiceName,
  addressLine1,
  zipCode,
  phone,
  googleRating,
  googleReviewsCount,
  slug,
  citySlug,
  stateSlug,
  isClaimed,
}: DentistCardProps) {
  const href = `/${stateSlug}/${citySlug}/${slug}`;
  const rating = googleRating ? parseFloat(googleRating) : null;

  return (
    <Card className="group overflow-hidden border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="p-0">
        <div className="flex">
          <div className="w-1.5 shrink-0 bg-gradient-to-b from-primary to-coral" />
          <div className="flex-1 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <Link href={href} className="group/link">
                  <h3 className="text-lg font-bold transition-colors group-hover/link:text-primary">
                    {practiceName ?? name}
                  </h3>
                </Link>
                {practiceName && practiceName !== name && (
                  <p className="text-sm text-muted-foreground">{name}</p>
                )}
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <svg
                    className="h-3.5 w-3.5 shrink-0 text-primary/60"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {addressLine1} &middot; {zipCode}
                </p>
                {phone && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-primary/60"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                    </svg>
                    <a
                      href={`tel:${phone.replace(/\D/g, "")}`}
                      className="text-primary hover:underline"
                    >
                      {formatPhone(phone)}
                    </a>
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                {rating !== null && (
                  <div className="flex items-center gap-1.5 rounded-full bg-sunshine/20 px-3 py-1">
                    <StarRating rating={rating} />
                    <span className="text-sm font-bold">
                      {rating.toFixed(1)}
                    </span>
                    {googleReviewsCount != null && (
                      <span className="text-xs text-muted-foreground">
                        ({googleReviewsCount})
                      </span>
                    )}
                  </div>
                )}
                {isClaimed && (
                  <Badge
                    variant="secondary"
                    className="border-0 bg-mint text-mint-foreground text-xs font-semibold"
                  >
                    Verified
                  </Badge>
                )}
              </div>
            </div>
            <div className="mt-4">
              <Link
                href={href}
                className="inline-flex items-center gap-1 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                View Profile
                <svg
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
