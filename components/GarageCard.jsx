import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Star } from 'lucide-react';

/**
 * @param {Object} props
 * @param {string} props.title
 * @param {string} props.location
 * @param {number|string} props.price_per_hour
 * @param {number} props.total_spaces
 * @param {number} props.available_spaces
 * @param {number} props.rating
 * @param {number} props.review_count
 * @param {boolean} [props.is_open]
 * @param {string|null|undefined} props.open_time
 * @param {string|null|undefined} props.close_time
 * @param {string|null|undefined} props.image_url
 * @param {string} [props.garageId] — used for Book Now link
 */
export default function GarageCard({
  title,
  location,
  price_per_hour,
  total_spaces,
  available_spaces,
  rating,
  review_count,
  is_open = true,
  open_time,
  close_time,
  image_url,
  garageId,
}) {
  const price =
    typeof price_per_hour === 'number'
      ? price_per_hour.toFixed(2)
      : String(price_per_hour ?? '0');

  const r = Math.min(5, Math.max(0, Number(rating) || 0));
  const reviews = Number(review_count) || 0;
  const available = Number(available_spaces) || 0;
  const total = Number(total_spaces) || 0;

  const hasAvailability = available > 0;
  const timeLabel = formatTimeRange(open_time, close_time);

  const bookHref = garageId ? `/garage/${garageId}` : '/search';
  const reviewsHref = garageId ? `/garage/${garageId}#reviews` : '/search';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-transform duration-200 hover:scale-[1.02] hover:shadow-lg">
      {/* Image */}
      <div className="relative h-[200px] w-full overflow-hidden rounded-t-2xl bg-neutral-100">
        {image_url ? (
          <Image
            src={image_url}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-400">
            <MapPin className="h-10 w-10" aria-hidden />
          </div>
        )}
        <div className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ${
              is_open
                ? 'bg-emerald-500 text-white'
                : 'bg-neutral-700/90 text-white'
            }`}
          >
            {is_open ? 'Open' : 'Closed'}
          </span>
          {timeLabel && (
            <span className="rounded-full border border-white/40 bg-white/95 px-2.5 py-0.5 text-xs font-medium text-neutral-800 shadow-sm backdrop-blur-sm">
              {timeLabel}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-neutral-900">{title}</h3>
          <span className="shrink-0 text-right text-lg font-bold text-orange-500">
            ${price}
            <span className="block text-xs font-semibold text-neutral-500">/hr</span>
          </span>
        </div>
        <p className="text-sm text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
            <span className="line-clamp-2">{location}</span>
          </span>
        </p>

        {/* Info row */}
        <div className="grid grid-cols-3 items-center gap-1 border-y border-neutral-100 py-2 text-xs sm:text-sm">
          <span className="font-medium text-neutral-700">
            {total} {total === 1 ? 'space' : 'spaces'}
          </span>
          <span className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-neutral-700 sm:flex-row sm:gap-1">
            <StarRow rating={r} />
            <span className="max-w-full truncate text-center leading-tight">
              {r.toFixed(1)} ({reviews} {reviews === 1 ? 'review' : 'reviews'})
            </span>
          </span>
          <span
            className={`text-right text-[11px] font-medium leading-tight sm:text-xs ${
              hasAvailability ? 'text-emerald-600' : 'text-neutral-400'
            }`}
          >
            {hasAvailability ? `Available (${available} spots)` : 'Full'}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2">
          <Link
            href={reviewsHref}
            className="flex w-full items-center justify-center rounded-xl border border-primary bg-white py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View Reviews
          </Link>
          <Link
            href={bookHref}
            className="flex w-full items-center justify-center rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}

function StarRow({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
            rating >= i - 0.25 ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'
          }`}
        />
      ))}
    </span>
  );
}

/**
 * Accepts Postgres time strings ("HH:MM:SS"), ISO-like strings, or null.
 */
function formatTimeRange(open, close) {
  if (!open || !close) return null;
  const a = parseTimeToDate(open);
  const b = parseTimeToDate(close);
  if (!a || !b) return null;
  const opts = { hour: 'numeric', minute: '2-digit', hour12: true };
  return `${a.toLocaleTimeString('en-US', opts)} - ${b.toLocaleTimeString('en-US', opts)}`;
}

function parseTimeToDate(value) {
  if (value == null) return null;
  const s = String(value).trim();
  const m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const d = new Date();
  d.setHours(Number(m[1]), Number(m[2]), m[3] != null ? Number(m[3]) : 0, 0);
  return d;
}
