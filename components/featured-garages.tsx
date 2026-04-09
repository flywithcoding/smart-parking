'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import GarageCard from '@/components/GarageCard';
import { FeaturedGaragesSkeleton } from '@/components/featured-garages-skeleton';

type GarageRow = Record<string, unknown>;

function mapGarageRow(row: GarageRow) {
  const id = String(row.id ?? '');
  const name = String(row.name ?? 'Garage');
  const city = String(row.city ?? '');
  const address = String(row.address ?? '');
  const location = [city, address].filter(Boolean).join(' · ') || 'Location';

  const images = row.images as string[] | undefined;
  const image_url =
    (typeof row.image_url === 'string' && row.image_url) ||
    (Array.isArray(images) && images[0]) ||
    null;

  const is_open =
    typeof row.is_open === 'boolean'
      ? row.is_open
      : typeof row.is_active === 'boolean'
        ? row.is_active
        : true;

  return {
    garageId: id,
    title: name,
    location,
    price_per_hour: row.hourly_rate ?? 0,
    total_spaces: Number(row.total_spaces ?? 0),
    available_spaces: Number(row.available_spaces ?? 0),
    rating: Number(row.average_rating ?? 0),
    review_count: Number(row.total_reviews ?? 0),
    is_open,
    open_time: row.open_time as string | null | undefined,
    close_time: row.close_time as string | null | undefined,
    image_url,
  };
}

export function FeaturedGarages() {
  const [rows, setRows] = useState<GarageRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      setError(null);
      try {
        const { data, error: qError } = await supabase
          .from('garages')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(12);

        if (qError) throw qError;
        if (!cancelled) setRows((data ?? []) as GarageRow[]);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load garages');
          setRows([]);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (rows === null) {
    return <FeaturedGaragesSkeleton />;
  }

  if (error) {
    return (
      <p className="rounded-2xl border border-red-100 bg-red-50 px-4 py-8 text-center text-sm text-red-800">
        {error}
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
        <p className="text-lg font-medium text-neutral-800">No garages yet</p>
        <p className="mt-2 text-sm text-neutral-500">
          Check back soon or use Find Parking to search when listings go live.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {rows.map((row) => {
        const props = mapGarageRow(row);
        return <GarageCard key={props.garageId} {...props} />;
      })}
    </div>
  );
}
