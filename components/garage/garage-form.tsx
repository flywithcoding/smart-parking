'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export function GarageForm({ garageId }: { garageId?: string }) {
  const router = useRouter();
  const { user, profile, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const role =
    profile?.role ??
    (user?.user_metadata && typeof user.user_metadata === 'object'
      ? (user.user_metadata as { role?: string }).role
      : undefined);

  const canEdit = useMemo(() => {
    return !isAuthLoading && isAuthenticated && !!user && role === 'garage_owner';
  }, [isAuthenticated, isAuthLoading, role, user]);

  const [formData, setFormData] = useState({
    name: '',
    addressLine1: '',
    city: '',
    state: '',
    zipCode: '',
    totalSpaces: '',
    pricePerHour: '',
    description: '',
    amenities: '',
    latitude: '37.7749',
    longitude: '-122.4194',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isPrefilling, setIsPrefilling] = useState(!!garageId);

  useEffect(() => {
    if (!garageId) return;
    if (!canEdit) return;

    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      setIsPrefilling(true);
      try {
        const { data, error } = await supabase
          .from('garages')
          .select('*')
          .eq('id', garageId)
          .single();
        if (error) throw error;

        if (cancelled) return;

        const g = data as any;
        setFormData({
          name: g?.name ?? '',
          addressLine1: g?.address ?? '',
          city: g?.city ?? '',
          state: '',
          zipCode: '',
          totalSpaces: g?.total_spaces?.toString?.() ?? '',
          pricePerHour: g?.hourly_rate?.toString?.() ?? '',
          description: g?.description ?? '',
          amenities: Array.isArray(g?.amenities) ? g.amenities.join(', ') : '',
          latitude: (g?.latitude ?? '37.7749').toString(),
          longitude: (g?.longitude ?? '-122.4194').toString(),
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load garage');
      } finally {
        if (!cancelled) setIsPrefilling(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [canEdit, garageId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.addressLine1 || !formData.city || !formData.totalSpaces || !formData.pricePerHour) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      if (!canEdit || !user) {
        toast.error('Please log in as a garage owner');
        return;
      }

      const supabase = createClient();
      const totalSpaces = parseInt(formData.totalSpaces);
      const hourlyRate = parseFloat(formData.pricePerHour);
      const latitude = parseFloat(formData.latitude);
      const longitude = parseFloat(formData.longitude);
      const amenities = formData.amenities.split(',').map((a) => a.trim()).filter(Boolean);
      const address = [formData.addressLine1, `${formData.state ?? ''} ${formData.zipCode ?? ''}`.trim()].filter(Boolean).join(', ');

      if (garageId) {
        const { error } = await supabase
          .from('garages')
          .update({
            name: formData.name,
            address,
            city: formData.city,
            total_spaces: totalSpaces,
            hourly_rate: hourlyRate,
            description: formData.description,
            amenities,
            latitude,
            longitude,
          })
          .eq('id', garageId)
          .eq('owner_id', user.id);
        if (error) throw error;
        toast.success('Garage updated successfully');
      } else {
        const { error } = await supabase
          .from('garages')
          .insert([
            {
              owner_id: user.id,
              name: formData.name,
              address,
              city: formData.city,
              total_spaces: totalSpaces,
              available_spaces: totalSpaces,
              hourly_rate: hourlyRate,
              daily_rate: null,
              monthly_rate: null,
              description: formData.description,
              amenities,
              images: [],
              is_active: true,
              latitude,
              longitude,
              average_rating: 0,
              total_reviews: 0,
            },
          ]);
        if (error) throw error;
        toast.success('Garage added successfully');
      }
      router.push('/garage-owner/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save garage');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{garageId ? 'Edit Garage' : 'Add New Garage'}</CardTitle>
        <CardDescription>
          {garageId ? 'Update your garage information' : 'Create a new parking garage listing'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Garage Name *</label>
              <Input
                type="text"
                name="name"
                placeholder="Downtown Premium Parking"
                value={formData.name}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Price per Hour ($) *</label>
              <Input
                type="number"
                name="pricePerHour"
                step="0.01"
                placeholder="8.50"
                value={formData.pricePerHour}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Street Address *</label>
            <Input
              type="text"
              name="addressLine1"
              placeholder="100 Market St"
              value={formData.addressLine1}
              onChange={handleChange}
              disabled={isSaving || isPrefilling}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">City *</label>
              <Input
                type="text"
                name="city"
                placeholder="San Francisco"
                value={formData.city}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">State *</label>
              <Input
                type="text"
                name="state"
                placeholder="CA"
                maxLength={2}
                value={formData.state}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Zip Code *</label>
              <Input
                type="text"
                name="zipCode"
                placeholder="94102"
                value={formData.zipCode}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Total Parking Spaces *</label>
              <Input
                type="number"
                name="totalSpaces"
                placeholder="50"
                value={formData.totalSpaces}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Latitude</label>
              <Input
                type="number"
                name="latitude"
                step="0.0001"
                placeholder="37.7749"
                value={formData.latitude}
                onChange={handleChange}
                disabled={isSaving || isPrefilling}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Longitude</label>
            <Input
              type="number"
              name="longitude"
              step="0.0001"
              placeholder="-122.4194"
              value={formData.longitude}
              onChange={handleChange}
              disabled={isSaving || isPrefilling}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              name="description"
              placeholder="Describe your parking facility..."
              value={formData.description}
              onChange={handleChange}
              disabled={isSaving || isPrefilling}
              className="w-full min-h-24 px-3 py-2 border rounded-md text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Amenities (comma-separated)</label>
            <Input
              type="text"
              name="amenities"
              placeholder="24/7 Security, CCTV, EV Charging, Car Wash"
              value={formData.amenities}
              onChange={handleChange}
              disabled={isSaving || isPrefilling}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isSaving || isPrefilling || !canEdit}>
              {isSaving ? 'Saving...' : isPrefilling ? 'Loading...' : garageId ? 'Update Garage' : 'Add Garage'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSaving || isPrefilling}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
