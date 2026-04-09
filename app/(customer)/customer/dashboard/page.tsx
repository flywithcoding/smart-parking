'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  bookingPaymentLabel,
  bookingStatusLabel,
  canCancelBooking,
  canPayBooking,
  expireStaleBookings,
} from '@/lib/booking-utils';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, CreditCard, MapPin, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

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

type PaymentRow = {
  id: string;
  booking_id: string;
  customer_id: string;
  amount: number;
  status: string;
  payment_method: string | null;
  transaction_id: string | null;
  created_at: string;
};

type GarageRowLite = {
  id: string;
  name: string;
  city: string;
};

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
    case 'completed':
      return 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100';
    case 'cancelled':
      return 'bg-red-100 text-red-800 hover:bg-red-100';
    case 'expired':
      return 'bg-neutral-200 text-neutral-800 hover:bg-neutral-200';
    default:
      return '';
  }
}

function paymentBadgeClass(paymentStatus: string, bookingStatus: string): string {
  if (bookingStatus === 'cancelled' || bookingStatus === 'expired') {
    return 'bg-neutral-100 text-neutral-600 hover:bg-neutral-100';
  }
  if (paymentStatus === 'paid') {
    return 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100';
  }
  return 'bg-amber-100 text-amber-900 hover:bg-amber-100';
}

export default function CustomerDashboard() {
  const router = useRouter();
  const { user, profile, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [garagesById, setGaragesById] = useState<Record<string, GarageRowLite>>({});
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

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
    if (role !== 'customer') {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, role, router]);

  const loadDashboardData = useCallback(async () => {
    if (!user || role !== 'customer') return;
    setIsDataLoading(true);
    try {
      const supabase = createClient();
      const exp = await expireStaleBookings(supabase, user.id);
      if (exp.error) toast.error(exp.error);

      const [{ data: bookingData, error: bookingError }, { data: paymentData, error: paymentError }] =
        await Promise.all([
          supabase
            .from('bookings')
            .select('*')
            .eq('customer_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('payments')
            .select('*')
            .eq('customer_id', user.id)
            .order('created_at', { ascending: false }),
        ]);

      if (bookingError) throw bookingError;
      if (paymentError) throw paymentError;

      const nextBookings = (bookingData ?? []) as BookingRow[];
      const nextPayments = (paymentData ?? []) as PaymentRow[];

      const garageIds = Array.from(new Set(nextBookings.map((b) => b.garage_id).filter(Boolean)));
      let garageMap: Record<string, GarageRowLite> = {};
      if (garageIds.length > 0) {
        const { data: garageData, error: garageError } = await supabase
          .from('garages')
          .select('id,name,city')
          .in('id', garageIds);
        if (garageError) throw garageError;
        (garageData ?? []).forEach((g) => {
          const gg = g as GarageRowLite;
          garageMap[gg.id] = gg;
        });
      }

      setBookings(nextBookings);
      setPayments(nextPayments);
      setGaragesById(garageMap);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setIsDataLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user || role !== 'customer') return;
    loadDashboardData();
  }, [isLoading, isAuthenticated, user, role, loadDashboardData]);

  const handleCancel = async (b: BookingRow) => {
    if (!user) return;
    if (!canCancelBooking(b)) return;
    if (!window.confirm('Cancel this booking?')) return;
    setActionId(b.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', b.id)
        .eq('customer_id', user.id);
      if (error) throw error;
      toast.success('Booking cancelled');
      await loadDashboardData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel');
    } finally {
      setActionId(null);
    }
  };

  const handlePayNow = async (b: BookingRow) => {
    if (!user) return;
    if (!canPayBooking(b)) return;
    setActionId(b.id);
    try {
      const supabase = createClient();
      const { error: uErr } = await supabase
        .from('bookings')
        .update({
          payment_status: 'paid',
          updated_at: new Date().toISOString(),
        })
        .eq('id', b.id)
        .eq('customer_id', user.id);
      if (uErr) throw uErr;

      const { data: existing } = await supabase.from('payments').select('id').eq('booking_id', b.id).maybeSingle();
      if (!existing) {
        const { error: pErr } = await supabase.from('payments').insert({
          booking_id: b.id,
          customer_id: user.id,
          amount: Number(b.total_cost ?? 0),
          status: 'completed',
          payment_method: 'card',
          transaction_id: `txn_${Date.now()}`,
        });
        if (pErr) throw pErr;
      }

      toast.success('Payment recorded');
      await loadDashboardData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setActionId(null);
    }
  };

  if (isLoading || !isAuthenticated || role !== 'customer') {
    return null;
  }

  const activeBookings = bookings.filter((b) => b.status === 'confirmed');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const totalSpent = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + (p.amount ?? 0), 0);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">My Dashboard</h1>
            <p className="text-muted-foreground">Manage your bookings and payments</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Bookings</p>
                    <p className="text-2xl font-bold">{activeBookings.length}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-blue-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Bookings</p>
                    <p className="text-2xl font-bold">{bookings.length}</p>
                  </div>
                  <MapPin className="w-8 h-8 text-red-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                    <p className="text-2xl font-bold">${totalSpent.toFixed(2)}</p>
                  </div>
                  <CreditCard className="w-8 h-8 text-green-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold">{completedBookings.length}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-purple-500 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="bookings">My Bookings</TabsTrigger>
              <TabsTrigger value="payments">Payment History</TabsTrigger>
            </TabsList>

            <TabsContent value="bookings" className="space-y-4">
              <div className="grid gap-4">
                {isDataLoading ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      Loading your bookings...
                    </CardContent>
                  </Card>
                ) : bookings.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Bookings Yet</h3>
                      <p className="text-muted-foreground mb-6">
                        Start by finding and booking a parking space.
                      </p>
                      <Button asChild>
                        <a href="/search">Find Parking</a>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>My Bookings</CardTitle>
                      <CardDescription>Pay before your session starts; unpaid bookings expire after the deadline.</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Garage</TableHead>
                            <TableHead>Check-in</TableHead>
                            <TableHead>Check-out</TableHead>
                            <TableHead>Pay by</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {bookings.map((b) => {
                            const g = garagesById[b.garage_id];
                            const payLabel = bookingPaymentLabel(b.payment_status, b.status);
                            const busy = actionId === b.id;
                            return (
                              <TableRow key={b.id}>
                                <TableCell className="font-medium min-w-[140px]">
                                  {g?.name ?? 'Garage'}{' '}
                                  {g?.city ? <span className="text-muted-foreground">· {g.city}</span> : null}
                                </TableCell>
                                <TableCell className="whitespace-nowrap">
                                  {new Date(b.check_in).toLocaleString()}
                                </TableCell>
                                <TableCell className="whitespace-nowrap">
                                  {new Date(b.check_out).toLocaleString()}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                  {b.expires_at ? new Date(b.expires_at).toLocaleString() : '—'}
                                </TableCell>
                                <TableCell>
                                  <Badge className={statusBadgeClass(b.status)} variant="secondary">
                                    {bookingStatusLabel(b.status)}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    className={paymentBadgeClass(b.payment_status, b.status)}
                                    variant="secondary"
                                  >
                                    {payLabel}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">${Number(b.total_cost ?? 0).toFixed(2)}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex flex-col items-end gap-1 sm:flex-row sm:justify-end">
                                    {canPayBooking(b) && (
                                      <Button
                                        size="sm"
                                        disabled={busy}
                                        onClick={() => handlePayNow(b)}
                                      >
                                        {busy ? '…' : 'Pay Now'}
                                      </Button>
                                    )}
                                    {canCancelBooking(b) && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={busy}
                                        onClick={() => handleCancel(b)}
                                      >
                                        Cancel
                                      </Button>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              {isDataLoading ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    Loading your payments...
                  </CardContent>
                </Card>
              ) : payments.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <CreditCard className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Payments Yet</h3>
                    <p className="text-muted-foreground">
                      Your payment history will appear here after you pay for a booking.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>All your parking payments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Transaction</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell>{new Date(p.created_at).toLocaleString()}</TableCell>
                            <TableCell className="capitalize">{p.status}</TableCell>
                            <TableCell>{p.payment_method ?? '-'}</TableCell>
                            <TableCell className="max-w-[220px] truncate">{p.transaction_id ?? '-'}</TableCell>
                            <TableCell className="text-right">${Number(p.amount ?? 0).toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}
