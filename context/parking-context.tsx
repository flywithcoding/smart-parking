'use client';

import React, { createContext, useState, useCallback, useEffect, useContext } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './auth-context';

export interface Garage {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  total_spaces: number;
  available_spaces: number;
  hourly_rate: number;
  daily_rate: number | null;
  monthly_rate: number | null;
  amenities: string[];
  images: string[];
  average_rating: number;
  total_reviews: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  garage_id: string;
  space_id: string | null;
  check_in: string;
  check_out: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'expired';
  total_cost: number;
  payment_status: 'pending' | 'paid';
  expires_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  garage_id: string;
  customer_id: string;
  booking_id: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  customer_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  payment_method: string | null;
  transaction_id: string | null;
  created_at: string;
  updated_at: string;
}

interface ParkingContextType {
  garages: Garage[];
  bookings: Booking[];
  reviews: Review[];
  payments: Payment[];
  isLoading: boolean;
  addGarage: (garage: Omit<Garage, 'id' | 'created_at' | 'updated_at' | 'average_rating' | 'total_reviews'>) => Promise<{ error?: string }>;
  updateGarage: (id: string, updates: Partial<Garage>) => Promise<{ error?: string }>;
  deleteGarage: (id: string) => Promise<{ error?: string }>;
  addBooking: (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error?: string }>;
  updateBooking: (id: string, updates: Partial<Booking>) => Promise<{ error?: string }>;
  addReview: (review: Omit<Review, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error?: string }>;
  addPayment: (payment: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error?: string }>;
  getGaragesByOwner: (ownerId: string) => Promise<Garage[]>;
  getBookingsByCustomer: (customerId: string) => Promise<Booking[]>;
  getGarageDetails: (garageId: string) => Promise<Garage | null>;
  getReviewsByGarage: (garageId: string) => Promise<Review[]>;
}

export const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [garages, setGarages] = useState<Garage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();
  const { user } = useAuth();

  // Load all garages on mount
  useEffect(() => {
    const loadGarages = async () => {
      try {
        const { data, error } = await supabase
          .from('garages')
          .select('*')
          .eq('is_active', true);
        
        if (!error && data) {
          setGarages(data as Garage[]);
        }
      } catch (error) {
        console.error('Error loading garages:', error);
      }
    };

    loadGarages();
  }, [supabase]);

  // Load user's bookings when user logs in
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) {
        setBookings([]);
        setPayments([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        
        const { data: bookingsData } = await supabase
          .from('bookings')
          .select('*')
          .eq('customer_id', user.id);
        
        const { data: paymentsData } = await supabase
          .from('payments')
          .select('*')
          .eq('customer_id', user.id);
        
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('*')
          .eq('customer_id', user.id);

        if (bookingsData) setBookings(bookingsData as Booking[]);
        if (paymentsData) setPayments(paymentsData as Payment[]);
        if (reviewsData) setReviews(reviewsData as Review[]);
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user, supabase]);

  const addGarage = useCallback(async (garage: Omit<Garage, 'id' | 'created_at' | 'updated_at' | 'average_rating' | 'total_reviews'>) => {
    try {
      const { data, error } = await supabase
        .from('garages')
        .insert([{ ...garage, average_rating: 0, total_reviews: 0 }])
        .select()
        .single();

      if (error) return { error: error.message };
      if (data) setGarages((prev) => [...prev, data as Garage]);
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to add garage' };
    }
  }, [supabase]);

  const updateGarage = useCallback(async (id: string, updates: Partial<Garage>) => {
    try {
      const { error } = await supabase
        .from('garages')
        .update(updates)
        .eq('id', id);

      if (error) return { error: error.message };
      setGarages((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to update garage' };
    }
  }, [supabase]);

  const deleteGarage = useCallback(async (id: string) => {
    try {
      const { error } = await supabase.from('garages').delete().eq('id', id);
      if (error) return { error: error.message };
      setGarages((prev) => prev.filter((g) => g.id !== id));
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to delete garage' };
    }
  }, [supabase]);

  const addBooking = useCallback(async (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert([booking])
        .select()
        .single();

      if (error) return { error: error.message };
      if (data) setBookings((prev) => [...prev, data as Booking]);
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to create booking' };
    }
  }, [supabase]);

  const updateBooking = useCallback(async (id: string, updates: Partial<Booking>) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) return { error: error.message };
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to update booking' };
    }
  }, [supabase]);

  const addReview = useCallback(async (review: Omit<Review, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert([review])
        .select()
        .single();

      if (error) return { error: error.message };
      if (data) {
        setReviews((prev) => [...prev, data as Review]);
        
        // Update garage rating
        const garageReviews = [...reviews, data as Review].filter((r) => r.garage_id === review.garage_id);
        const avgRating = garageReviews.reduce((sum, r) => sum + r.rating, 0) / garageReviews.length;
        
        await updateGarage(review.garage_id, {
          average_rating: Math.round(avgRating * 10) / 10,
          total_reviews: garageReviews.length,
        });
      }
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to add review' };
    }
  }, [supabase, reviews, updateGarage]);

  const addPayment = useCallback(async (payment: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .insert([payment])
        .select()
        .single();

      if (error) return { error: error.message };
      if (data) setPayments((prev) => [...prev, data as Payment]);
      return { error: undefined };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to create payment' };
    }
  }, [supabase]);

  const getGaragesByOwner = useCallback(async (ownerId: string) => {
    try {
      const { data, error } = await supabase
        .from('garages')
        .select('*')
        .eq('owner_id', ownerId);
      
      if (error) throw error;
      return (data as Garage[]) || [];
    } catch (error) {
      console.error('Error fetching garages:', error);
      return [];
    }
  }, [supabase]);

  const getBookingsByCustomer = useCallback(async (customerId: string) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('customer_id', customerId);
      
      if (error) throw error;
      return (data as Booking[]) || [];
    } catch (error) {
      console.error('Error fetching bookings:', error);
      return [];
    }
  }, [supabase]);

  const getGarageDetails = useCallback(async (garageId: string) => {
    try {
      const { data, error } = await supabase
        .from('garages')
        .select('*')
        .eq('id', garageId)
        .single();
      
      if (error) throw error;
      return (data as Garage) || null;
    } catch (error) {
      console.error('Error fetching garage details:', error);
      return null;
    }
  }, [supabase]);

  const getReviewsByGarage = useCallback(async (garageId: string) => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('garage_id', garageId);
      
      if (error) throw error;
      return (data as Review[]) || [];
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  }, [supabase]);

  return (
    <ParkingContext.Provider
      value={{
        garages,
        bookings,
        reviews,
        payments,
        isLoading,
        addGarage,
        updateGarage,
        deleteGarage,
        addBooking,
        updateBooking,
        addReview,
        addPayment,
        getGaragesByOwner,
        getBookingsByCustomer,
        getGarageDetails,
        getReviewsByGarage,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);
  if (!context) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
}
