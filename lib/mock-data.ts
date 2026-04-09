import { User, Garage, ParkingSpace, Booking, Review, Payment } from './types';

export const mockUsers: User[] = [
  {
    id: 'user_1',
    email: 'customer@example.com',
    password: 'password123',
    fullName: 'John Doe',
    phone: '(555) 123-4567',
    role: 'customer',
    addressLine1: '123 Main St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'user_2',
    email: 'owner@example.com',
    password: 'password123',
    fullName: 'Jane Smith',
    phone: '(555) 987-6543',
    role: 'garage_owner',
    addressLine1: '456 Oak Ave',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    createdAt: new Date('2024-01-10'),
  },
];

export const mockGarages: Garage[] = [
  {
    id: 'garage_1',
    ownerId: 'user_2',
    name: 'Downtown Premium Parking',
    addressLine1: '100 Market St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    latitude: 37.7908,
    longitude: -122.3944,
    totalSpaces: 50,
    currentAvailable: 12,
    amenities: ['24/7 Security', 'CCTV', 'Electric Charging', 'Car Wash'],
    pricePerHour: 8.5,
    description: 'Premium underground parking in the heart of downtown with state-of-the-art security.',
    images: [
      'https://images.unsplash.com/photo-1549399542-7e3f3b76fc50?w=500',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    ],
    rating: 4.5,
    reviewCount: 42,
    createdAt: new Date('2024-01-05'),
  },
  {
    id: 'garage_2',
    ownerId: 'user_2',
    name: 'Mission District Parking',
    addressLine1: '789 Valencia St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    latitude: 37.7599,
    longitude: -122.4148,
    totalSpaces: 75,
    currentAvailable: 28,
    amenities: ['24/7 Security', 'Monthly Passes', 'EV Charging'],
    pricePerHour: 6.0,
    description: 'Spacious parking facility with competitive rates and excellent customer service.',
    images: [
      'https://images.unsplash.com/photo-1486299967070-08de941ceaa2?w=500',
      'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=500',
    ],
    rating: 4.2,
    reviewCount: 38,
    createdAt: new Date('2024-01-08'),
  },
  {
    id: 'garage_3',
    ownerId: 'user_2',
    name: 'Bay View Secure Parking',
    addressLine1: '321 Embarcadero',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    latitude: 37.7907,
    longitude: -122.3962,
    totalSpaces: 100,
    currentAvailable: 45,
    amenities: ['24/7 Security', 'CCTV', 'Car Wash', 'Valet Service', 'Premium Lighting'],
    pricePerHour: 10.0,
    description: 'Luxury parking with white-glove service and premium amenities.',
    images: [
      'https://images.unsplash.com/photo-1605559424843-9e4c3ca3806d?w=500',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    ],
    rating: 4.8,
    reviewCount: 56,
    createdAt: new Date('2024-01-12'),
  },
  {
    id: 'garage_4',
    ownerId: 'user_2',
    name: 'Financial District Garage',
    addressLine1: '555 California St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94104',
    latitude: 37.7936,
    longitude: -122.3989,
    totalSpaces: 120,
    currentAvailable: 52,
    amenities: ['24/7 Security', 'Executive Lounge', 'WiFi', 'EV Charging'],
    pricePerHour: 7.5,
    description: 'Premium business parking with executive amenities.',
    images: [
      'https://images.unsplash.com/photo-1557804506-669714d2e9d8?w=500',
      'https://images.unsplash.com/photo-1486407773174-8799c4b639b9?w=500',
    ],
    rating: 4.6,
    reviewCount: 73,
    createdAt: new Date('2024-01-20'),
  },
];

export const mockParkingSpaces: ParkingSpace[] = [];

export const mockBookings: Booking[] = [
  {
    id: 'booking_1',
    userId: 'user_1',
    garageId: 'garage_1',
    spaceId: 'space_1',
    startTime: new Date('2024-04-05T10:00:00'),
    endTime: new Date('2024-04-05T14:00:00'),
    status: 'completed',
    totalPrice: 34.0,
    paymentStatus: 'paid',
    createdAt: new Date('2024-04-01'),
  },
  {
    id: 'booking_2',
    userId: 'user_1',
    garageId: 'garage_2',
    spaceId: 'space_2',
    startTime: new Date('2024-04-06T09:00:00'),
    endTime: new Date('2024-04-06T12:00:00'),
    status: 'confirmed',
    totalPrice: 18.0,
    paymentStatus: 'paid',
    createdAt: new Date('2024-04-04'),
  },
];

export const mockReviews: Review[] = [
  {
    id: 'review_1',
    userId: 'user_1',
    garageId: 'garage_1',
    rating: 5,
    comment: 'Excellent service and clean facilities. Highly recommended!',
    createdAt: new Date('2024-04-01'),
  },
  {
    id: 'review_2',
    userId: 'user_1',
    garageId: 'garage_2',
    rating: 4,
    comment: 'Good location and reasonable prices. Easy to book.',
    createdAt: new Date('2024-04-02'),
  },
  {
    id: 'review_3',
    userId: 'user_1',
    garageId: 'garage_3',
    rating: 5,
    comment: 'Premium experience with top-notch security.',
    createdAt: new Date('2024-04-03'),
  },
];

export const mockPayments: Payment[] = [
  {
    id: 'payment_1',
    bookingId: 'booking_1',
    userId: 'user_1',
    amount: 34.0,
    status: 'completed',
    transactionId: 'txn_1234567890',
    createdAt: new Date('2024-04-01'),
  },
  {
    id: 'payment_2',
    bookingId: 'booking_2',
    userId: 'user_1',
    amount: 18.0,
    status: 'completed',
    transactionId: 'txn_0987654321',
    createdAt: new Date('2024-04-04'),
  },
];

// Generate parking spaces for each garage
export function generateParkingSpaces(): ParkingSpace[] {
  let spaces: ParkingSpace[] = [];
  mockGarages.forEach((garage) => {
    for (let i = 1; i <= garage.totalSpaces; i++) {
      spaces.push({
        id: `space_${garage.id}_${i}`,
        garageId: garage.id,
        spaceNumber: `${String.fromCharCode(64 + Math.ceil(i / 10))}${(i % 10) || 10}`,
        type: i % 3 === 0 ? 'accessible' : i % 2 === 0 ? 'compact' : 'standard',
        available: Math.random() > 0.3,
        lastUpdated: new Date(),
      });
    }
  });
  return spaces;
}
