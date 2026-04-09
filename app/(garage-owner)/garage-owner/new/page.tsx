'use client';

import { useAuth } from '@/context/auth-context';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { GarageForm } from '@/components/garage/garage-form';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function NewGaragePage() {
  const { user, profile, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const role =
    profile?.role ??
    (user?.user_metadata && typeof user.user_metadata === 'object'
      ? (user.user_metadata as { role?: string }).role
      : undefined);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (role !== 'garage_owner') {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, role, router]);

  if (isLoading || !isAuthenticated || role !== 'garage_owner') {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <GarageForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
