'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Garage } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import GarageCard from '@/components/GarageCard';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

type GarageRow = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  total_spaces: number;
  available_spaces: number;
  hourly_rate: number;
  amenities: string[];
  images: string[];
  average_rating: number;
  total_reviews: number;
  is_active: boolean;
  created_at: string;
  open_time?: string | null;
  close_time?: string | null;
  image_url?: string | null;
  is_open?: boolean | null;
};

export default function SearchPage() {
  const [garages, setGarages] = useState<Garage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAmenity, setSelectedAmenity] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('garages')
          .select(
            'id,owner_id,name,description,address,city,latitude,longitude,total_spaces,available_spaces,hourly_rate,amenities,images,average_rating,total_reviews,is_active,created_at,open_time,close_time,image_url,is_open'
          )
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const mapped = ((data ?? []) as GarageRow[]).map((g) => ({
          id: g.id,
          ownerId: g.owner_id,
          name: g.name,
          addressLine1: g.address ?? '',
          city: g.city ?? '',
          state: '',
          zipCode: '',
          latitude: g.latitude,
          longitude: g.longitude,
          totalSpaces: g.total_spaces,
          currentAvailable: g.available_spaces,
          amenities: Array.isArray(g.amenities) ? g.amenities : [],
          pricePerHour: g.hourly_rate,
          description: g.description ?? '',
          images: Array.isArray(g.images) ? g.images : [],
          rating: g.average_rating ?? 0,
          reviewCount: g.total_reviews ?? 0,
          createdAt: new Date(g.created_at),
          openTime: g.open_time ?? null,
          closeTime: g.close_time ?? null,
          imageUrl: g.image_url ?? null,
          isOpen:
            typeof g.is_open === 'boolean' ? g.is_open : g.is_active,
        })) satisfies Garage[];

        if (cancelled) return;
        setGarages(mapped);
      } catch (err) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : 'Failed to load garages');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Get all unique amenities
  const allAmenities = useMemo(() => {
    const amenities = new Set<string>();
    garages.forEach((g) => g.amenities.forEach((a) => amenities.add(a)));
    return Array.from(amenities).sort();
  }, [garages]);

  // Filter garages
  const filteredGarages = useMemo(() => {
    return garages.filter((garage) => {
      // Search query filter
      const matchesQuery =
        searchQuery === '' ||
        garage.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        garage.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        garage.description.toLowerCase().includes(searchQuery.toLowerCase());

      // Amenity filter
      const matchesAmenity =
        !selectedAmenity || garage.amenities.includes(selectedAmenity);

      // Price filter
      const minP = minPrice ? parseFloat(minPrice) : 0;
      const maxP = maxPrice ? parseFloat(maxPrice) : Infinity;
      const matchesPrice = garage.pricePerHour >= minP && garage.pricePerHour <= maxP;

      return matchesQuery && matchesAmenity && matchesPrice;
    });
  }, [garages, searchQuery, selectedAmenity, minPrice, maxPrice]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Find Parking</h1>
            <p className="text-muted-foreground">Search and filter available parking spaces</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters */}
            <div className="lg:col-span-1">
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Search</label>
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Garage name or city"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Price Range</label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        step="0.50"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        step="0.50"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-semibold">Amenities</label>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {allAmenities.map((amenity) => (
                        <button
                          key={amenity}
                          onClick={() =>
                            setSelectedAmenity(
                              selectedAmenity === amenity ? null : amenity
                            )
                          }
                          className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                            selectedAmenity === amenity
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-muted'
                          }`}
                        >
                          {amenity}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(searchQuery || selectedAmenity || minPrice || maxPrice) && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedAmenity(null);
                        setMinPrice('');
                        setMaxPrice('');
                      }}
                      className="w-full text-sm text-primary hover:underline"
                    >
                      Clear Filters
                    </button>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {isLoading ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    Loading garages...
                  </CardContent>
                </Card>
              ) : filteredGarages.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Garages Found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search or filter criteria.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing {filteredGarages.length} parking {filteredGarages.length === 1 ? 'garage' : 'garages'}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredGarages.map((garage) => (
                      <GarageCard
                        key={garage.id}
                        garageId={garage.id}
                        title={garage.name}
                        location={[garage.city, garage.addressLine1].filter(Boolean).join(' · ')}
                        price_per_hour={garage.pricePerHour}
                        total_spaces={garage.totalSpaces}
                        available_spaces={garage.currentAvailable}
                        rating={garage.rating}
                        review_count={garage.reviewCount}
                        is_open={garage.isOpen ?? true}
                        open_time={garage.openTime ?? undefined}
                        close_time={garage.closeTime ?? undefined}
                        image_url={
                          garage.imageUrl ?? garage.images?.[0] ?? null
                        }
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
