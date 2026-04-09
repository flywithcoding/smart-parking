'use client';

import { useAuth } from '@/context/auth-context';
import { useParking } from '@/context/parking-context';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { GarageForm } from '@/components/garage/garage-form';
import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export default function EditGaragePage() {
  const { user, profile, isAuthenticated, isLoading } = useAuth();
  const { getGarageDetails } = useParking();
  const router = useRouter();
  const params = useParams();
  const garageId = params.id as string;

  const role =
    profile?.role ??
    (user?.user_metadata && typeof user.user_metadata === 'object'
      ? (user.user_metadata as { role?: string }).role
      : undefined);

  const garage = getGarageDetails(garageId);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (role !== 'garage_owner') {
      router.push('/');
      return;
    }
    if (garage && garage.ownerId !== user.id) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, role, user, garage, router]);

  if (isLoading || !isAuthenticated || role !== 'garage_owner') {
    return null;
  }

  if (!garage) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="py-12 text-center">
                <h3 className="text-lg font-semibold mb-2">Garage Not Found</h3>
                <p className="text-muted-foreground">The garage you&apos;re looking for doesn&apos;t exist.</p>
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
          <div className="max-w-2xl mx-auto">
            <GarageForm garageId={garageId} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
