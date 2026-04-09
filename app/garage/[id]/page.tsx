'use client';

import { useParams } from 'next/navigation';
import { useParking } from '@/context/parking-context';
import { useAuth } from '@/context/auth-context';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { GarageDetail } from '@/components/garage/garage-detail';
import { BookingForm } from '@/components/booking/booking-form';
import { ReviewForm } from '@/components/review/review-form';
import { ReviewList } from '@/components/review/review-list';
import { Card, CardContent } from '@/components/ui/card';

export default function GarageDetailPage() {
  const params = useParams();
  const garageId = params.id as string;
  const { getGarageDetails } = useParking();
  const { user, isAuthenticated } = useAuth();

  const garage = getGarageDetails(garageId);

  if (!garage) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="py-12 text-center">
                <h3 className="text-lg font-semibold mb-2">Garage Not Found</h3>
                <p className="text-muted-foreground">The parking garage you&apos;re looking for doesn&apos;t exist.</p>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <GarageDetail garage={garage} />
              
              <div id="reviews" className="scroll-mt-24 space-y-8">
                {isAuthenticated && user?.role === 'customer' && (
                  <ReviewForm garageId={garageId} />
                )}

                <ReviewList garageId={garageId} />
              </div>
            </div>
            <div>
              <BookingForm garage={garage} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
