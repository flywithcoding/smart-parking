import type { SupabaseClient } from '@supabase/supabase-js';

/** Mark unpaid bookings past expires_at as expired (client-side, with RLS). */
export async function expireStaleBookings(
  supabase: SupabaseClient,
  customerId: string,
): Promise<{ error?: string }> {
  const now = new Date().toISOString();
  const { data: stale, error: selErr } = await supabase
    .from('bookings')
    .select('id')
    .eq('customer_id', customerId)
    .eq('status', 'confirmed')
    .eq('payment_status', 'pending')
    .lt('expires_at', now);

  if (selErr) return { error: selErr.message };
  const ids = (stale ?? []).map((r: { id: string }) => r.id);
  if (ids.length === 0) return {};

  const { error: updErr } = await supabase
    .from('bookings')
    .update({ status: 'expired', updated_at: now })
    .in('id', ids);

  if (updErr) return { error: updErr.message };
  return {};
}

export function bookingStatusLabel(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'Confirmed';
    case 'cancelled':
      return 'Cancelled';
    case 'completed':
      return 'Completed';
    case 'expired':
      return 'Expired';
    default:
      return status;
  }
}

export function bookingPaymentLabel(
  paymentStatus: string,
  bookingStatus: string,
): string {
  if (bookingStatus === 'cancelled') return '—';
  if (bookingStatus === 'expired') return '—';
  if (paymentStatus === 'paid') return 'Paid';
  if (paymentStatus === 'pending') return 'Pending Payment';
  return paymentStatus;
}

export function canPayBooking(booking: {
  status: string;
  payment_status: string;
  expires_at?: string | null;
}): boolean {
  if (booking.status !== 'confirmed') return false;
  if (booking.payment_status !== 'pending') return false;
  if (!booking.expires_at) return true;
  return new Date(booking.expires_at) > new Date();
}

export function canCancelBooking(booking: { status: string }): boolean {
  return booking.status === 'confirmed';
}
