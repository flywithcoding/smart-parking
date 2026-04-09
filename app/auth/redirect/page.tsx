'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';

export default function AuthRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user, profile } = useAuth();

  const role =
    profile?.role ??
    (user?.user_metadata && typeof user.user_metadata === 'object'
      ? (user.user_metadata as { role?: string }).role
      : undefined);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (role === 'garage_owner') {
      router.replace('/garage-owner/dashboard');
      return;
    }
    router.replace('/customer/dashboard');
  }, [isAuthenticated, isLoading, role, router]);

  return null;
}

