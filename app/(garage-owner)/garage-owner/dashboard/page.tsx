'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Building2, TrendingUp, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { bookingPaymentLabel, bookingStatusLabel } from '@/lib/booking-utils';

type OwnerGarageRow = {
  id: string;
  owner_id: string;
  name: string;
  city: string;
  total_spaces: number;
  available_spaces: number;
  hourly_rate: number;
  is_active: boolean;
  created_at: string;
};

type BookingRow = {
  id: string;
  customer_id: string;
  garage_id: string;
  check_in: string;
  check_out: string;
  status: string;
  total_cost: number;
  payment_status: string;
  expires_at?: string | null;
  cancelled_at?: string | null;
  created_at: string;
};

export default function GarageOwnerDashboard() {
  const router = useRouter();
  const { user, profile, isAuthenticated, isLoading } = useAuth();
  const [garages, setGarages] = useState<OwnerGarageRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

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

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user || role !== 'garage_owner') return;

    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      setIsDataLoading(true);
      try {
        const { data: garageData, error: garageError } = await supabase
          .from('garages')
          .select('id,owner_id,name,city,total_spaces,available_spaces,hourly_rate,is_active,created_at')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false });

        if (garageError) throw garageError;
        const nextGarages = (garageData ?? []) as OwnerGarageRow[];

        let nextBookings: BookingRow[] = [];
        const garageIds = nextGarages.map((g) => g.id);
        if (garageIds.length > 0) {
          const { data: bookingData, error: bookingError } = await supabase
            .from('bookings')
            .select('*')
            .in('garage_id', garageIds)
            .order('created_at', { ascending: false });
          if (bookingError) throw bookingError;
          nextBookings = (bookingData ?? []) as BookingRow[];
        }

        if (cancelled) return;
        setGarages(nextGarages);
        setBookings(nextBookings);
      } catch (err) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : 'Failed to load owner dashboard data');
        }
      } finally {
        if (!cancelled) setIsDataLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isLoading, role, user]);

  if (isLoading || !isAuthenticated || role !== 'garage_owner') {
    return null;
  }

  const totalRevenue = useMemo(() => {
    return bookings
      .filter((b) => b.payment_status === 'paid')
      .reduce((sum, b) => sum + Number(b.total_cost ?? 0), 0);
  }, [bookings]);

  const handleEdit = (garageId: string) => {
    router.push(`/garage-owner/edit/${garageId}`);
  };

  const handleDelete = async (garageId: string) => {
    if (!window.confirm('Are you sure you want to delete this garage?')) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.from('garages').delete().eq('id', garageId);
      if (error) throw error;
      setGarages((prev) => prev.filter((g) => g.id !== garageId));
      setBookings((prev) => prev.filter((b) => b.garage_id !== garageId));
      toast.success('Garage deleted successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete garage');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Garages</h1>
              <p className="text-muted-foreground">Manage your parking facilities and bookings</p>
            </div>
            <Button asChild>
              <a href="/garage-owner/new">
                <Plus className="w-4 h-4 mr-2" />
                Add New Garage
              </a>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Garages</p>
                    <p className="text-2xl font-bold">{garages.length}</p>
                  </div>
                  <Building2 className="w-8 h-8 text-primary opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Bookings</p>
                    <p className="text-2xl font-bold">
                      {bookings.filter((b) => b.status === 'confirmed').length}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Spaces</p>
                    <p className="text-2xl font-bold">
                      {garages.reduce((sum, g) => sum + Number(g.total_spaces ?? 0), 0)}
                    </p>
                  </div>
                  <Building2 className="w-8 h-8 text-orange-500 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Garages */}
          {isDataLoading ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Loading your garages...
              </CardContent>
            </Card>
          ) : garages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Building2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Garages Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first parking garage to get started.
                </p>
                <Button asChild>
                  <a href="/garage-owner/new">Add New Garage</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>My Garages</CardTitle>
                <CardDescription>Garages you listed</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Spaces</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {garages.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell className="font-medium">{g.name}</TableCell>
                        <TableCell>{g.city}</TableCell>
                        <TableCell>
                          {g.available_spaces}/{g.total_spaces}
                        </TableCell>
                        <TableCell>${Number(g.hourly_rate ?? 0).toFixed(2)}/hr</TableCell>
                        <TableCell>{g.is_active ? 'Active' : 'Inactive'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(g.id)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(g.id)}>
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Bookings */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Garage Bookings</CardTitle>
              <CardDescription>Bookings made on your garages</CardDescription>
            </CardHeader>
            <CardContent>
              {isDataLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading bookings...</div>
              ) : bookings.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">No bookings yet.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Garage</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Check-in</TableHead>
                      <TableHead>Check-out</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((b) => {
                      const garageName = garages.find((g) => g.id === b.garage_id)?.name ?? 'Garage';
                      return (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium">{garageName}</TableCell>
                          <TableCell className="max-w-[220px] truncate">{b.customer_id}</TableCell>
                          <TableCell>{new Date(b.check_in).toLocaleString()}</TableCell>
                          <TableCell>{new Date(b.check_out).toLocaleString()}</TableCell>
                          <TableCell>{bookingStatusLabel(b.status)}</TableCell>
                          <TableCell>{bookingPaymentLabel(b.payment_status, b.status)}</TableCell>
                          <TableCell className="text-right">${Number(b.total_cost ?? 0).toFixed(2)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
