'use client';

import { Booking, Garage } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, DollarSign, MapPin, CreditCard } from 'lucide-react';

interface BookingCardProps {
  booking: Booking;
  garage: Garage | undefined;
  onCancel?: (id: string) => void;
}

export function BookingCard({ booking, garage, onCancel }: BookingCardProps) {
  const startDate = new Date(booking.startTime);
  const endDate = new Date(booking.endTime);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-neutral-200 text-neutral-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-amber-100 text-amber-900';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const paymentLabel = booking.paymentStatus === 'pending' ? 'Pending Payment' : 'Paid';

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-lg">{garage?.name || 'Unknown Garage'}</h3>
              {garage && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" />
                  {garage.city}, {garage.state}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
              <Badge className={getPaymentStatusColor(booking.paymentStatus)}>{paymentLabel}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>{startDate.toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>
                {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              <span className="font-semibold">${booking.totalPrice.toFixed(2)}</span>
            </div>
            {booking.paymentStatus === 'paid' && (
              <div className="flex items-center gap-1 text-green-600 text-sm">
                <CreditCard className="w-4 h-4" />
                Paid
              </div>
            )}
          </div>

          {booking.status === 'confirmed' && (
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onCancel?.(booking.id)}
                className="w-full"
              >
                Cancel Booking
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
