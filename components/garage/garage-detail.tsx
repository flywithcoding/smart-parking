'use client';

import Image from 'next/image';
import { Garage } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, DollarSign, Clock, Shield } from 'lucide-react';

interface GarageDetailProps {
  garage: Garage;
}

export function GarageDetail({ garage }: GarageDetailProps) {
  return (
    <div className="space-y-6">
      {/* Images */}
      {garage.images.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {garage.images.map((image, idx) => (
            <div
              key={idx}
              className="relative w-full h-48 md:h-64 rounded-lg overflow-hidden bg-muted"
            >
              <Image
                src={image}
                alt={`${garage.name} - Image ${idx + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">{garage.name}</h2>
              <div className="flex items-center gap-1 mb-3">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{garage.rating}</span>
                <span className="text-muted-foreground">({garage.reviewCount} reviews)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Price</p>
                  <p className="font-semibold">${garage.pricePerHour}/hr</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Available</p>
                  <p className="font-semibold">{garage.currentAvailable}/{garage.totalSpaces}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-semibold text-sm">{garage.city}, {garage.state}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Security</p>
                  <p className="font-semibold text-sm">24/7</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Address</h3>
              <p className="text-sm text-muted-foreground">
                {garage.addressLine1}<br />
                {garage.city}, {garage.state} {garage.zipCode}
              </p>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Description</h3>
              <p className="text-sm text-muted-foreground">{garage.description}</p>
            </div>

            {garage.amenities.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {garage.amenities.map((amenity, idx) => (
                    <Badge key={idx} variant="secondary">
                      {amenity}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
