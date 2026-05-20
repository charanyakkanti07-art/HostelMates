export type UserRole = 'STUDENT' | 'OWNER';

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: any; // Firestore Timestamp
}

export interface Hostel {
  id: string;
  name: string;
  description: string;
  location: string;
  pricePerMonth: number;
  bedsAvailable: number;
  sharingOptions: string[];
  facilities: string[];
  images: string[];
  latitude: number;
  longitude: number;
  ownerId: string;
  verified: boolean;
  ratingAverage: number;
  createdAt: any;
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

export interface Booking {
  id: string;
  hostelId: string;
  studentId: string;
  ownerId: string;
  sharingType: string;
  status: BookingStatus;
  tokenAmount: number;
  createdAt: any;
}

export interface Review {
  id: string;
  hostelId: string;
  studentId: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: any;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage: string;
  updatedAt: any;
}
