'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Garage } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, DollarSign, Trash2, Edit2 } from 'lucide-react';

interface GarageCardProps {
  garage: Garage;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  showActions?: boolean;
}

export function GarageCard({ garage, onDelete, onEdit, showActions = false }: GarageCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
        {garage.images.length > 0 ? (
          <Image
            src={garage.images[0]}
            alt={garage.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant="secondary">{garage.currentAvailable} spaces</Badge>
        </div>
      </div>

      <CardContent className="pt-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{garage.name}</h3>

        <div className="space-y-2 mb-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{garage.city}, {garage.state}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" />
            <span className="font-semibold">${garage.pricePerHour}/hour</span>
          </div>
        </div>

        <div className="flex items-center gap-1 mb-4">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">{garage.rating}</span>
          <span className="text-xs text-muted-foreground">({garage.reviewCount} reviews)</span>
        </div>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{garage.description}</p>

        <div className="flex flex-wrap gap-1 mb-4">
          {garage.amenities.slice(0, 2).map((amenity, idx) => (
            <Badge key={idx} variant="outline" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {garage.amenities.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{garage.amenities.length - 2} more
            </Badge>
          )}
        </div>

        <div className="flex gap-2">
          {showActions ? (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit?.(garage.id)}
                className="flex-1"
              >
                <Edit2 className="w-4 h-4 mr-1" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onDelete?.(garage.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button asChild className="w-full">
              <Link href={`/garage/${garage.id}`}>View Details</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
