import { dayName, formatTime } from "@/lib/utils";

interface HourEntry {
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

export function DentistHours({ hours }: { hours: HourEntry[] }) {
  if (hours.length === 0) return null;

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">Office Hours</h3>
      <dl className="space-y-1 text-sm">
        {hours.map((h) => (
          <div key={h.dayOfWeek} className="flex justify-between">
            <dt className="text-muted-foreground">{dayName(h.dayOfWeek)}</dt>
            <dd className="font-medium">
              {h.isClosed
                ? "Closed"
                : h.openTime && h.closeTime
                  ? `${formatTime(h.openTime)} - ${formatTime(h.closeTime)}`
                  : "Hours not available"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
