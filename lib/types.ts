export type UserRole = 'client' | 'admin'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  isValidated: boolean
  createdAt: string
  phone?: string
}

export interface Hotel {
  id: string
  name: string
  city: string
  country: string
  address: string
  description: string
  category: number // 1-5 stars
  rating: number // 0-5
  reviewCount: number
  pricePerNight: number
  images: string[]
  amenities: string[]
  roomTypes: RoomType[]
  isActive: boolean
}

export interface RoomType {
  id: string
  name: string
  description: string
  capacity: number
  pricePerNight: number
  totalRooms: number
  amenities: string[]
}

export interface Reservation {
  id: string
  hotelId: string
  hotelName: string
  userId: string
  userName: string
  roomTypeId: string
  roomTypeName: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  createdAt: string
  promoCode?: string
  discount?: number
}

export interface Promo {
  id: string
  code: string
  description: string
  discountPercent: number
  validFrom: string
  validUntil: string
  isActive: boolean
  usageLimit: number
  usageCount: number
  hotelIds: string[] // Hôtels auxquels cette promo est assignée (vide = tous les hôtels)
}

export interface Review {
  id: string
  hotelId: string
  userId: string
  userName: string
  rating?: number // Note optionnelle (1-5)
  comment?: string // Commentaire optionnel
  createdAt: string
  isApproved: boolean
  reservationId?: string // ID de la réservation liée
}

export interface HotelPromo {
  id: string
  hotelId: string
  hotelName: string
  title: string
  description: string
  discountPercent: number
  validFrom: string
  validUntil: string
  isActive: boolean
}

export interface SearchFilters {
  query: string
  city: string
  minPrice: number
  maxPrice: number
  minRating: number
  category: number[]
  amenities: string[]
  checkIn: string
  checkOut: string
  guests: number
}
