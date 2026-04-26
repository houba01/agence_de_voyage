'use client'

import type { Hotel, User, Reservation, Promo, Review, HotelPromo } from './types'
import { mockHotels, mockUsers, mockReservations, mockPromos, mockReviews, mockHotelPromos } from './data'

// Simuler une base de données avec localStorage
const STORAGE_KEYS = {
  HOTELS: 'voyagepro_hotels',
  USERS: 'voyagepro_users',
  RESERVATIONS: 'voyagepro_reservations',
  PROMOS: 'voyagepro_promos',
  REVIEWS: 'voyagepro_reviews',
  HOTEL_PROMOS: 'voyagepro_hotel_promos',
  CURRENT_USER: 'voyagepro_current_user'
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  const stored = localStorage.getItem(key)
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultValue))
    return defaultValue
  }
  return JSON.parse(stored)
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// Hotels
export function getHotels(): Hotel[] {
  return getFromStorage(STORAGE_KEYS.HOTELS, mockHotels)
}

export function getHotel(id: string): Hotel | undefined {
  return getHotels().find(h => h.id === id)
}

export function addHotel(hotel: Omit<Hotel, 'id'>): Hotel {
  const hotels = getHotels()
  const newHotel: Hotel = { ...hotel, id: `hotel-${Date.now()}` }
  hotels.push(newHotel)
  setToStorage(STORAGE_KEYS.HOTELS, hotels)
  return newHotel
}

export function updateHotel(id: string, updates: Partial<Hotel>): Hotel | null {
  const hotels = getHotels()
  const index = hotels.findIndex(h => h.id === id)
  if (index === -1) return null
  hotels[index] = { ...hotels[index], ...updates }
  setToStorage(STORAGE_KEYS.HOTELS, hotels)
  return hotels[index]
}

export function deleteHotel(id: string): boolean {
  const hotels = getHotels()
  const filtered = hotels.filter(h => h.id !== id)
  if (filtered.length === hotels.length) return false
  setToStorage(STORAGE_KEYS.HOTELS, filtered)
  return true
}

// Users
export function getUsers(): User[] {
  return getFromStorage(STORAGE_KEYS.USERS, mockUsers)
}

export function getUser(id: string): User | undefined {
  return getUsers().find(u => u.id === id)
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email === email)
}

export function addUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers()
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString()
  }
  users.push(newUser)
  setToStorage(STORAGE_KEYS.USERS, users)
  return newUser
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const users = getUsers()
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return null
  users[index] = { ...users[index], ...updates }
  setToStorage(STORAGE_KEYS.USERS, users)
  return users[index]
}

export function validateUser(id: string): User | null {
  return updateUser(id, { isValidated: true })
}

// Auth
export function getCurrentUser(): User | null {
  return getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null)
}

export function setCurrentUser(user: User | null): void {
  setToStorage(STORAGE_KEYS.CURRENT_USER, user)
}

export function login(email: string, password: string): User | null {
  // Simulation: accepter n'importe quel mot de passe
  const user = getUserByEmail(email)
  if (user) {
    setCurrentUser(user)
    return user
  }
  return null
}

export function register(name: string, email: string, password: string, phone?: string): User | null {
  if (getUserByEmail(email)) return null
  const user = addUser({
    name,
    email,
    role: 'client',
    isValidated: false,
    phone
  })
  setCurrentUser(user)
  return user
}

export function logout(): void {
  setCurrentUser(null)
}

// Reservations
export function getReservations(): Reservation[] {
  return getFromStorage(STORAGE_KEYS.RESERVATIONS, mockReservations)
}

export function getUserReservations(userId: string): Reservation[] {
  return getReservations().filter(r => r.userId === userId)
}

export function getHotelReservations(hotelId: string): Reservation[] {
  return getReservations().filter(r => r.hotelId === hotelId)
}

export function addReservation(reservation: Omit<Reservation, 'id' | 'createdAt'>): Reservation {
  const reservations = getReservations()
  const newReservation: Reservation = {
    ...reservation,
    id: `res-${Date.now()}`,
    createdAt: new Date().toISOString()
  }
  reservations.push(newReservation)
  setToStorage(STORAGE_KEYS.RESERVATIONS, reservations)
  return newReservation
}

export function updateReservation(id: string, updates: Partial<Reservation>): Reservation | null {
  const reservations = getReservations()
  const index = reservations.findIndex(r => r.id === id)
  if (index === -1) return null
  reservations[index] = { ...reservations[index], ...updates }
  setToStorage(STORAGE_KEYS.RESERVATIONS, reservations)
  return reservations[index]
}

export function cancelReservation(id: string): Reservation | null {
  return updateReservation(id, { status: 'cancelled' })
}

// Promos
export function getPromos(): Promo[] {
  return getFromStorage(STORAGE_KEYS.PROMOS, mockPromos)
}

export function getPromo(id: string): Promo | undefined {
  return getPromos().find(p => p.id === id)
}

export function getPromoByCode(code: string, hotelId?: string): Promo | undefined {
  return getPromos().find(p => {
    if (p.code.toUpperCase() !== code.toUpperCase() || !p.isActive) return false
    // Si hotelIds est vide, la promo est valide pour tous les hôtels
    if (!hotelId) return true
    if (p.hotelIds.length === 0) return true
    return p.hotelIds.includes(hotelId)
  })
}

// Vérifier si un utilisateur a une réservation pour un hôtel
export function userHasReservationForHotel(userId: string, hotelId: string): boolean {
  const reservations = getUserReservations(userId)
  return reservations.some(r => 
    r.hotelId === hotelId && 
    (r.status === 'pending' || r.status === 'confirmed' || r.status === 'completed')
  )
}

// Vérifier si un utilisateur a déjà laissé un avis pour un hôtel
export function userHasReviewForHotel(userId: string, hotelId: string): boolean {
  const reviews = getReviews()
  return reviews.some(r => r.userId === userId && r.hotelId === hotelId)
}

export function addPromo(promo: Omit<Promo, 'id'>): Promo {
  const promos = getPromos()
  const newPromo: Promo = { ...promo, id: `promo-${Date.now()}` }
  promos.push(newPromo)
  setToStorage(STORAGE_KEYS.PROMOS, promos)
  return newPromo
}

export function updatePromo(id: string, updates: Partial<Promo>): Promo | null {
  const promos = getPromos()
  const index = promos.findIndex(p => p.id === id)
  if (index === -1) return null
  promos[index] = { ...promos[index], ...updates }
  setToStorage(STORAGE_KEYS.PROMOS, promos)
  return promos[index]
}

export function deletePromo(id: string): boolean {
  const promos = getPromos()
  const filtered = promos.filter(p => p.id !== id)
  if (filtered.length === promos.length) return false
  setToStorage(STORAGE_KEYS.PROMOS, filtered)
  return true
}

// Check availability
export function checkAvailability(
  hotelId: string,
  roomTypeId: string,
  checkIn: string,
  checkOut: string
): { available: boolean; roomsAvailable: number } {
  const hotel = getHotel(hotelId)
  if (!hotel) return { available: false, roomsAvailable: 0 }
  
  const roomType = hotel.roomTypes.find(rt => rt.id === roomTypeId)
  if (!roomType) return { available: false, roomsAvailable: 0 }
  
  const reservations = getHotelReservations(hotelId).filter(r => 
    r.roomTypeId === roomTypeId &&
    r.status !== 'cancelled' &&
    !(new Date(r.checkOut) <= new Date(checkIn) || new Date(r.checkIn) >= new Date(checkOut))
  )
  
  const roomsAvailable = roomType.totalRooms - reservations.length
  return { available: roomsAvailable > 0, roomsAvailable }
}

// Reviews
export function getReviews(): Review[] {
  return getFromStorage(STORAGE_KEYS.REVIEWS, mockReviews)
}

export function getHotelReviews(hotelId: string): Review[] {
  return getReviews().filter(r => r.hotelId === hotelId && r.isApproved)
}

export function getAllHotelReviews(hotelId: string): Review[] {
  return getReviews().filter(r => r.hotelId === hotelId)
}

export function getPendingReviews(): Review[] {
  return getReviews().filter(r => !r.isApproved)
}

export function addReview(review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Review | null {
  // Vérifier que l'utilisateur a au moins une note OU un commentaire
  if (!review.rating && !review.comment?.trim()) {
    return null
  }
  
  const reviews = getReviews()
  const newReview: Review = {
    ...review,
    id: `rev-${Date.now()}`,
    createdAt: new Date().toISOString(),
    isApproved: false
  }
  reviews.push(newReview)
  setToStorage(STORAGE_KEYS.REVIEWS, reviews)
  return newReview
}

export function approveReview(id: string): Review | null {
  const reviews = getReviews()
  const index = reviews.findIndex(r => r.id === id)
  if (index === -1) return null
  reviews[index].isApproved = true
  setToStorage(STORAGE_KEYS.REVIEWS, reviews)
  
  // Update hotel rating (only count reviews with ratings)
  const hotelId = reviews[index].hotelId
  const hotelReviews = reviews.filter(r => r.hotelId === hotelId && r.isApproved && r.rating)
  if (hotelReviews.length > 0) {
    const avgRating = hotelReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / hotelReviews.length
    updateHotel(hotelId, { rating: Math.round(avgRating * 10) / 10, reviewCount: hotelReviews.length })
  }
  
  return reviews[index]
}

export function deleteReview(id: string): boolean {
  const reviews = getReviews()
  const filtered = reviews.filter(r => r.id !== id)
  if (filtered.length === reviews.length) return false
  setToStorage(STORAGE_KEYS.REVIEWS, filtered)
  return true
}

// Hotel Promos (displayed to clients like store sales)
export function getHotelPromos(): HotelPromo[] {
  return getFromStorage(STORAGE_KEYS.HOTEL_PROMOS, mockHotelPromos)
}

export function getActiveHotelPromos(): HotelPromo[] {
  const now = new Date()
  return getHotelPromos().filter(p => {
    const validFrom = new Date(p.validFrom)
    const validUntil = new Date(p.validUntil)
    return p.isActive && now >= validFrom && now <= validUntil
  })
}

export function getHotelPromo(hotelId: string): HotelPromo | undefined {
  return getActiveHotelPromos().find(p => p.hotelId === hotelId)
}

export function addHotelPromo(promo: Omit<HotelPromo, 'id'>): HotelPromo {
  const promos = getHotelPromos()
  const newPromo: HotelPromo = { ...promo, id: `hp-${Date.now()}` }
  promos.push(newPromo)
  setToStorage(STORAGE_KEYS.HOTEL_PROMOS, promos)
  return newPromo
}

export function updateHotelPromo(id: string, updates: Partial<HotelPromo>): HotelPromo | null {
  const promos = getHotelPromos()
  const index = promos.findIndex(p => p.id === id)
  if (index === -1) return null
  promos[index] = { ...promos[index], ...updates }
  setToStorage(STORAGE_KEYS.HOTEL_PROMOS, promos)
  return promos[index]
}

export function deleteHotelPromo(id: string): boolean {
  const promos = getHotelPromos()
  const filtered = promos.filter(p => p.id !== id)
  if (filtered.length === promos.length) return false
  setToStorage(STORAGE_KEYS.HOTEL_PROMOS, filtered)
  return true
}

// Statistics
export function getStatistics() {
  const hotels = getHotels()
  const users = getUsers()
  const reservations = getReservations()
  const promos = getPromos()
  
  const totalRevenue = reservations
    .filter(r => r.status === 'confirmed' || r.status === 'completed')
    .reduce((sum, r) => sum + r.totalPrice, 0)
  
  const pendingReservations = reservations.filter(r => r.status === 'pending').length
  const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length
  const cancelledReservations = reservations.filter(r => r.status === 'cancelled').length
  
  const pendingValidations = users.filter(u => u.role === 'client' && !u.isValidated).length
  
  const reservationsByMonth = reservations.reduce((acc, r) => {
    const month = new Date(r.createdAt).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  const revenueByHotel = reservations
    .filter(r => r.status !== 'cancelled')
    .reduce((acc, r) => {
      acc[r.hotelName] = (acc[r.hotelName] || 0) + r.totalPrice
      return acc
    }, {} as Record<string, number>)
  
  return {
    totalHotels: hotels.filter(h => h.isActive).length,
    totalClients: users.filter(u => u.role === 'client').length,
    totalReservations: reservations.length,
    totalRevenue,
    pendingReservations,
    confirmedReservations,
    cancelledReservations,
    pendingValidations,
    activePromos: promos.filter(p => p.isActive).length,
    reservationsByMonth,
    revenueByHotel
  }
}
