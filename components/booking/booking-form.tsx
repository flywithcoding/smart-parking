'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { useParking } from '@/context/parking-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

type GarageLike = {
  id: string;
  name: string;
  pricePerHour?: number;
  hourly_rate?: number;
};

interface BookingFormProps {
  garage: GarageLike;
}

function getHourlyRate(garage: GarageLike): number {
  if (typeof garage.hourly_rate === 'number') return garage.hourly_rate;
  if (typeof garage.pricePerHour === 'number') return garage.pricePerHour;
  return 0;
}

export function BookingForm({ garage }: BookingFormProps) {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { addBooking } = useParking();

  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('17:00');
  const [isLoading, setIsLoading] = useState(false);

  const hourlyRate = getHourlyRate(garage);

  const calculateTotal = (): number => {
    if (!startDate || !endDate || !startTime || !endTime) return 0;

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return hours > 0 ? Math.round(hours * hourlyRate * 100) / 100 : 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || profile?.role !== 'customer') {
      toast.error('You must be logged in as a customer to book');
      router.push('/login');
      return;
    }

    if (!startDate || !endDate || !startTime || !endTime) {
      toast.error('Please fill in all date and time fields');
      return;
    }

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (end <= start) {
      toast.error('End time must be after start time');
      return;
    }

    if (start < new Date()) {
      toast.error('Cannot book parking in the past');
      return;
    }

    setIsLoading(true);
    try {
      const totalPrice = calculateTotal();
      const payDeadline = new Date(Date.now() + 30 * 60 * 1000);
      const beforeStart = new Date(start.getTime() - 60 * 60 * 1000);
      const expiresAt =
        payDeadline < beforeStart ? payDeadline : beforeStart > new Date() ? beforeStart : payDeadline;

      const { error } = await addBooking({
        customer_id: user.id,
        garage_id: garage.id,
        space_id: null,
        check_in: start.toISOString(),
        check_out: end.toISOString(),
        status: 'confirmed',
        total_cost: totalPrice,
        payment_status: 'pending',
        expires_at: expiresAt.toISOString(),
        cancelled_at: null,
      });

      if (error) {
        toast.error(error);
        return;
      }

      toast.success('Booking created. Complete payment before the deadline in My Bookings.');
      router.push('/customer/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to complete booking');
    } finally {
      setIsLoading(false);
    }
  };

  const total = calculateTotal();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Book Parking Space</CardTitle>
        <CardDescription>Complete your booking at {garage.name}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">{garage.name}</h4>
            <p className="text-sm text-muted-foreground">${hourlyRate.toFixed(2)}/hour</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date *</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Time *</label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">End Date *</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">End Time *</label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {total > 0 && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total Price:</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Payment is required before your session starts. You will have a limited time to pay after
                booking.
              </p>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading || total <= 0}>
            {isLoading ? 'Processing...' : `Book Now - $${total.toFixed(2)}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
