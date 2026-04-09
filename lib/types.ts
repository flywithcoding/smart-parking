// User types
export type UserRole = 'customer' | 'garage_owner';

export interface User {
  id: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: UserRole;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  createdAt: Date;
}

export interface Garage {
  id: string;
  ownerId: string;
  name: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  totalSpaces: number;
  currentAvailable: number;
  amenities: string[];
  pricePerHour: number;
  description: string;
  images: string[];
  rating: number;
  reviewCount: number;
  createdAt: Date;
  /** From garages.open_time / close_time (optional) */
  openTime?: string | null;
  closeTime?: string | null;
  /** From garages.image_url; card falls back to images[0] */
  imageUrl?: string | null;
  /** From garages.is_open; badge falls back to is_active when mapping */
  isOpen?: boolean;
}

export interface ParkingSpace {
  id: string;
  garageId: string;
  spaceNumber: string;
  type: 'standard' | 'compact' | 'accessible';
  available: boolean;
  lastUpdated: Date;
}

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'expired';
export type BookingPaymentStatus = 'pending' | 'paid';
export type PaymentRecordStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Booking {
  id: string;
  userId: string;
  garageId: string;
  spaceId: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  totalPrice: number;
  paymentStatus: BookingPaymentStatus;
  createdAt: Date;
  notes?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  userId: string;
  amount: number;
  status: PaymentRecordStatus;
  transactionId: string;
  createdAt: Date;
}

export interface Review {
  id: string;
  userId: string;
  garageId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: Omit<User, 'id' | 'createdAt'>) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface ParkingContextType {
  garages: Garage[];
  bookings: Booking[];
  reviews: Review[];
  payments: Payment[];
  addGarage: (garage: Omit<Garage, 'id' | 'createdAt' | 'rating' | 'reviewCount'>) => void;
  updateGarage: (id: string, garage: Partial<Garage>) => void;
  deleteGarage: (id: string) => void;
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => void;
  updateBooking: (id: string, booking: Partial<Booking>) => void;
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
  addPayment: (payment: Omit<Payment, 'id' | 'createdAt'>) => void;
  getGaragesByOwner: (ownerId: string) => Garage[];
  getBookingsByUser: (userId: string) => Booking[];
  getGarageDetails: (garageId: string) => Garage | undefined;
  updateParkingSpaceAvailability: (spaceId: string, available: boolean) => void;
}
