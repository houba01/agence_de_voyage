'use client'

import { useState, useEffect, use } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { 
  Star, MapPin, ChevronLeft, Users, Calendar, 
  Wifi, Waves, Utensils, Car, Dumbbell, Coffee, 
  Sparkles, CheckCircle2, XCircle, Percent,
  MessageSquare, ThumbsUp, User
} from 'lucide-react'
import type { Hotel, RoomType, Review, HotelPromo } from '@/lib/types'
import { 
  getHotel, checkAvailability, addReservation,
  getHotelReviews, addReview, getHotelPromo, userHasReservationForHotel,
  userHasReviewForHotel
} from '@/lib/store'

const amenityIcons: Record<string, React.ReactNode> = {
  'WiFi': <Wifi className="h-4 w-4" />,
  'Piscine': <Waves className="h-4 w-4" />,
  'Restaurant': <Utensils className="h-4 w-4" />,
  'Parking': <Car className="h-4 w-4" />,
  'Salle de sport': <Dumbbell className="h-4 w-4" />,
  'Spa': <Sparkles className="h-4 w-4" />,
  'Petit-déjeuner inclus': <Coffee className="h-4 w-4" />,
}

export default function HotelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const { toast } = useToast()
  
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)
  const [discount, setDiscount] = useState(0)
  const [availability, setAvailability] = useState<{ available: boolean; roomsAvailable: number } | null>(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  
  // Reviews
  const [reviews, setReviews] = useState<Review[]>([])
  const [newReviewRating, setNewReviewRating] = useState<number | null>(null)
  const [newReviewComment, setNewReviewComment] = useState('')
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [canReview, setCanReview] = useState(false)
  const [hasAlreadyReviewed, setHasAlreadyReviewed] = useState(false)
  
  // Hotel Promo
  const [hotelPromo, setHotelPromo] = useState<HotelPromo | null>(null)

  useEffect(() => {
    const hotelData = getHotel(id)
    if (hotelData) {
      setHotel(hotelData)
      setSelectedRoom(hotelData.roomTypes[0])
      setReviews(getHotelReviews(id))
      const promo = getHotelPromo(id)
      if (promo) {
        setHotelPromo(promo)
        setDiscount(promo.discountPercent)
      }
    }
  }, [id])

  // Check for book param
  useEffect(() => {
    if (searchParams.get('book') === 'true') {
      if (!user) {
        toast({
          title: 'Connexion requise',
          description: 'Veuillez vous connecter pour réserver',
          variant: 'destructive',
        })
        // Rediriger vers la page d'accueil avec un paramètre pour ouvrir la modale de connexion
        router.push('/?login=true')
      } else {
        setIsBookingOpen(true)
      }
    }
  }, [searchParams, user, router, toast])

  // Vérifier si l'utilisateur peut laisser un avis (a une réservation confirmée/complétée)
  useEffect(() => {
    if (user && id) {
      const hasReservation = userHasReservationForHotel(user.id, id)
      const alreadyReviewed = userHasReviewForHotel(user.id, id)
      setCanReview(hasReservation && !alreadyReviewed)
      setHasAlreadyReviewed(alreadyReviewed)
    } else {
      setCanReview(false)
      setHasAlreadyReviewed(false)
    }
  }, [user, id])

  useEffect(() => {
    if (selectedRoom && checkIn && checkOut && hotel) {
      const result = checkAvailability(hotel.id, selectedRoom.id, checkIn, checkOut)
      setAvailability(result)
    } else {
      setAvailability(null)
    }
  }, [selectedRoom, checkIn, checkOut, hotel])

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diff = end.getTime() - start.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const calculateTotal = () => {
    if (!selectedRoom) return 0
    const nights = calculateNights()
    const subtotal = selectedRoom.pricePerNight * nights
    return subtotal - (subtotal * discount / 100)
  }

  const handleBooking = () => {
    if (!user) {
      toast({
        title: 'Connexion requise',
        description: 'Veuillez vous connecter pour réserver',
        variant: 'destructive',
      })
      router.push('/connexion')
      return
    }

    if (!selectedRoom || !checkIn || !checkOut || !hotel) return

    addReservation({
      hotelId: hotel.id,
      hotelName: hotel.name,
      userId: user.id,
      userName: user.name,
      roomTypeId: selectedRoom.id,
      roomTypeName: selectedRoom.name,
      checkIn,
      checkOut,
      guests,
      totalPrice: calculateTotal(),
      status: 'pending',
      promoCode: discount > 0 ? hotelPromo?.title : undefined,
      discount: discount > 0 ? discount : undefined,
    })

    toast({
      title: 'Demande de réservation envoyée',
      description: 'Votre demande a été envoyée et sera examinée par un administrateur',
    })

    setIsBookingOpen(false)
    router.push('/mes-reservations')
  }

  const handleSubmitReview = () => {
    if (!user) {
      toast({
        title: 'Connexion requise',
        description: 'Veuillez vous connecter pour laisser un avis',
        variant: 'destructive',
      })
      router.push('/connexion')
      return
    }

    if (!canReview) {
      toast({
        title: 'Réservation requise',
        description: 'Vous devez avoir effectué une réservation confirmée pour laisser un avis',
        variant: 'destructive',
      })
      return
    }

    // Vérifier qu'il y a au moins une note OU un commentaire
    if (!newReviewRating && !newReviewComment.trim()) {
      toast({
        title: 'Avis incomplet',
        description: 'Veuillez donner une note et/ou écrire un commentaire',
        variant: 'destructive',
      })
      return
    }

    const result = addReview({
      hotelId: id,
      userId: user.id,
      userName: user.name,
      rating: newReviewRating || undefined,
      comment: newReviewComment.trim() || undefined,
    })

    if (result) {
      toast({
        title: 'Avis soumis',
        description: 'Votre avis sera visible après validation par l\'administrateur',
      })

      setNewReviewComment('')
      setNewReviewRating(null)
      setIsReviewDialogOpen(false)
      setHasAlreadyReviewed(true)
      setCanReview(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  if (!hotel) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  const nights = calculateNights()
  const total = calculateTotal()

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/hotels">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Retour aux hôtels
            </Link>
          </Button>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Galerie et infos */}
            <div className="lg:col-span-2 space-y-6">
              {/* Promo Banner */}
              {hotelPromo && (
                <div className="bg-gradient-to-r from-accent/20 to-accent/5 border border-accent/30 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Percent className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-foreground">{hotelPromo.title}</h3>
                      <p className="text-sm text-muted-foreground">{hotelPromo.description}</p>
                    </div>
                    <Badge className="bg-accent text-accent-foreground text-lg px-4 py-2">
                      -{hotelPromo.discountPercent}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Valide jusqu&apos;au {formatDate(hotelPromo.validUntil)}
                  </p>
                </div>
              )}

              {/* Galerie */}
              <div className="space-y-4">
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                  <Image
                    src={hotel.images[selectedImage]}
                    alt={hotel.name}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-black/20" />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {hotel.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-lg ${
                        selectedImage === index ? 'ring-2 ring-primary' : ''
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${hotel.name} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Infos hôtel */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {Array.from({ length: hotel.category }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <h1 className="text-3xl font-bold text-foreground">{hotel.name}</h1>
                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{hotel.address}</span>
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2">
                    <Star className="h-5 w-5 fill-primary text-primary" />
                    <span className="font-semibold text-primary">{hotel.rating}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {hotel.reviewCount} avis vérifiés
                  </span>
                </div>
              </div>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {hotel.description}
                  </p>
                </CardContent>
              </Card>

              {/* Équipements */}
              <Card>
                <CardHeader>
                  <CardTitle>Équipements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {hotel.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 text-sm">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          {amenityIcons[amenity] || <Sparkles className="h-4 w-4" />}
                        </div>
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Types de chambres */}
              <Card>
                <CardHeader>
                  <CardTitle>Types de chambres</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hotel.roomTypes.map((room) => (
                    <div
                      key={room.id}
                      onClick={() => setSelectedRoom(room)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedRoom?.id === room.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{room.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {room.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>Jusqu&apos;à {room.capacity} personnes</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {room.amenities.map((a) => (
                              <Badge key={a} variant="secondary" className="text-xs">
                                {a}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          {hotelPromo ? (
                            <>
                              <p className="text-sm line-through text-muted-foreground">
                                {room.pricePerNight}€
                              </p>
                              <p className="text-2xl font-bold text-primary">
                                {Math.round(room.pricePerNight * (1 - hotelPromo.discountPercent / 100))}€
                              </p>
                            </>
                          ) : (
                            <p className="text-2xl font-bold text-primary">
                              {room.pricePerNight}€
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">par nuit</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Avis clients */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Avis clients
                    </CardTitle>
                    <CardDescription>
                      {reviews.length} avis vérifiés
                    </CardDescription>
                  </div>
                  {hasAlreadyReviewed ? (
                    <Badge variant="secondary">Avis déjà soumis</Badge>
                  ) : canReview ? (
                    <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <ThumbsUp className="h-4 w-4 mr-2" />
                          Donner mon avis
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Laisser un avis</DialogTitle>
                          <DialogDescription>
                            Partagez votre expérience avec les autres voyageurs.
                            Vous pouvez donner une note, un commentaire, ou les deux.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Votre note (optionnelle)</Label>
                            <div className="flex gap-2 items-center">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setNewReviewRating(newReviewRating === star ? null : star)}
                                  className="transition-transform hover:scale-110"
                                >
                                  <Star 
                                    className={`h-8 w-8 ${
                                      newReviewRating && star <= newReviewRating 
                                        ? 'fill-accent text-accent' 
                                        : 'text-muted'
                                    }`} 
                                  />
                                </button>
                              ))}
                              {newReviewRating && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setNewReviewRating(null)}
                                  className="text-xs text-muted-foreground"
                                >
                                  Effacer
                                </Button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="review-comment">Votre commentaire (optionnel)</Label>
                            <Textarea
                              id="review-comment"
                              placeholder="Décrivez votre séjour, ce que vous avez aimé..."
                              value={newReviewComment}
                              onChange={(e) => setNewReviewComment(e.target.value)}
                              rows={4}
                            />
                          </div>

                          <p className="text-xs text-muted-foreground">
                            Vous devez fournir au moins une note ou un commentaire.
                          </p>

                          <div className="flex gap-2 pt-4">
                            <Button 
                              variant="outline" 
                              onClick={() => setIsReviewDialogOpen(false)}
                              className="flex-1"
                            >
                              Annuler
                            </Button>
                            <Button 
                              onClick={handleSubmitReview} 
                              className="flex-1"
                              disabled={!newReviewRating && !newReviewComment.trim()}
                            >
                              Soumettre l&apos;avis
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  ) : user ? (
                    <Badge variant="outline" className="text-muted-foreground">
                      Réservation requise
                    </Badge>
                  ) : (
                    <Button variant="outline" asChild>
                      <Link href="/connexion">Se connecter</Link>
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {reviews.length > 0 ? (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="border-b pb-4 last:border-0 last:pb-0">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <User className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-medium">{review.userName}</p>
                                <p className="text-xs text-muted-foreground">
                                  {formatDate(review.createdAt)}
                                </p>
                              </div>
                            </div>
                            {review.rating && (
                              <div className="flex items-center gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating! 
                                        ? 'fill-accent text-accent' 
                                        : 'text-muted'
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                          {review.comment && (
                            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                              {review.comment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Aucun avis pour le moment</p>
                      <p className="text-sm">Soyez le premier à partager votre expérience !</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar réservation */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Réserver</CardTitle>
                  <CardDescription>
                    Sélectionnez vos dates et vérifiez la disponibilité
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Arrivée</Label>
                      <Input
                        type="date"
                        value={checkIn}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setCheckIn(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Départ</Label>
                      <Input
                        type="date"
                        value={checkOut}
                        min={checkIn || new Date().toISOString().split('T')[0]}
                        onChange={(e) => setCheckOut(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Voyageurs</Label>
                    <Select value={String(guests)} onValueChange={(v) => setGuests(Number(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n} voyageur{n > 1 ? 's' : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedRoom && (
                    <div className="rounded-lg bg-muted p-3">
                      <p className="text-sm font-medium">{selectedRoom.name}</p>
                      {hotelPromo ? (
                        <div className="flex items-center gap-2">
                          <p className="text-sm line-through text-muted-foreground">
                            {selectedRoom.pricePerNight}€
                          </p>
                          <p className="text-lg font-bold text-primary">
                            {Math.round(selectedRoom.pricePerNight * (1 - hotelPromo.discountPercent / 100))}€ / nuit
                          </p>
                        </div>
                      ) : (
                        <p className="text-lg font-bold text-primary">
                          {selectedRoom.pricePerNight}€ / nuit
                        </p>
                      )}
                    </div>
                  )}

                  {/* Disponibilité */}
                  {availability && (
                    <div className={`flex items-center gap-2 rounded-lg p-3 ${
                      availability.available 
                        ? 'bg-green-50 text-green-700' 
                        : 'bg-red-50 text-red-700'
                    }`}>
                      {availability.available ? (
                        <>
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="text-sm font-medium">
                            {availability.roomsAvailable} chambre{availability.roomsAvailable > 1 ? 's' : ''} disponible{availability.roomsAvailable > 1 ? 's' : ''}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5" />
                          <span className="text-sm font-medium">Non disponible</span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Récapitulatif */}
                  {nights > 0 && selectedRoom && (
                    <div className="space-y-2 border-t pt-4">
                      <div className="flex justify-between text-sm">
                        <span>{selectedRoom.pricePerNight}€ x {nights} nuit{nights > 1 ? 's' : ''}</span>
                        <span>{selectedRoom.pricePerNight * nights}€</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Réduction ({discount}%)</span>
                          <span>-{(selectedRoom.pricePerNight * nights * discount / 100).toFixed(0)}€</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Total</span>
                        <span>{total.toFixed(0)}€</span>
                      </div>
                    </div>
                  )}

                  <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        className="w-full" 
                        size="lg"
                        disabled={!availability?.available || nights === 0}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        Réserver maintenant
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirmer la réservation</DialogTitle>
                        <DialogDescription>
                          Vérifiez les détails de votre réservation
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="rounded-lg border p-4 space-y-2">
                          <h4 className="font-semibold">{hotel.name}</h4>
                          <p className="text-sm text-muted-foreground">{selectedRoom?.name}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Arrivée</p>
                              <p className="font-medium">{new Date(checkIn).toLocaleDateString('fr-FR')}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Départ</p>
                              <p className="font-medium">{new Date(checkOut).toLocaleDateString('fr-FR')}</p>
                            </div>
                          </div>
                          {discount > 0 && (
                            <Badge className="bg-accent text-accent-foreground">
                              -{discount}% de réduction appliquée
                            </Badge>
                          )}
                          <div className="flex justify-between items-center pt-2 border-t">
                            <span>{nights} nuit{nights > 1 ? 's' : ''}, {guests} voyageur{guests > 1 ? 's' : ''}</span>
                            <span className="text-xl font-bold text-primary">{total.toFixed(0)}€</span>
                          </div>
                        </div>
                        
                        {!user && (
                          <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                            Vous devez être connecté pour finaliser votre réservation.
                          </p>
                        )}

                        <div className="flex gap-2">
                          <Button variant="outline" onClick={() => setIsBookingOpen(false)} className="flex-1">
                            Annuler
                          </Button>
                          <Button onClick={handleBooking} className="flex-1">
                            Confirmer
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
