'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { Calendar, MapPin, Users, XCircle, Hotel, Clock, CreditCard } from 'lucide-react'
import type { Reservation } from '@/lib/types'
import { getUserReservations, cancelReservation } from '@/lib/store'

const statusConfig = {
  pending: { label: 'En attente', class: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmée', class: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Annulée', class: 'bg-red-100 text-red-800' },
  completed: { label: 'Terminée', class: 'bg-blue-100 text-blue-800' },
}

export default function MesReservationsPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const { toast } = useToast()
  
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/connexion')
      return
    }
    
    if (user) {
      const userReservations = getUserReservations(user.id)
      setReservations(userReservations.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
      setIsLoading(false)
    }
  }, [user, authLoading, router])

  const handleCancel = (id: string) => {
    const result = cancelReservation(id)
    if (result) {
      setReservations(prev => prev.map(r => 
        r.id === id ? { ...r, status: 'cancelled' } : r
      ))
      toast({
        title: 'Réservation annulée',
        description: 'Votre réservation a été annulée avec succès',
      })
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Mes réservations</h1>
            <p className="mt-2 text-muted-foreground">
              Gérez et suivez toutes vos réservations d&apos;hôtels
            </p>
          </div>

          {reservations.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Hotel className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold">Aucune réservation</h3>
                <p className="text-muted-foreground mt-2 mb-4">
                  Vous n&apos;avez pas encore effectué de réservation
                </p>
                <Button asChild>
                  <Link href="/hotels">Découvrir nos hôtels</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reservations.map((reservation) => (
                <Card key={reservation.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{reservation.hotelName}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {reservation.roomTypeName}
                        </CardDescription>
                      </div>
                      <Badge className={statusConfig[reservation.status].class}>
                        {statusConfig[reservation.status].label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="text-muted-foreground">Séjour</p>
                          <p className="font-medium">
                            {formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="text-muted-foreground">Durée</p>
                          <p className="font-medium">
                            {calculateNights(reservation.checkIn, reservation.checkOut)} nuit(s)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="text-muted-foreground">Voyageurs</p>
                          <p className="font-medium">{reservation.guests} personne(s)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="text-muted-foreground">Total</p>
                          <p className="font-medium text-primary">
                            {reservation.totalPrice}€
                            {reservation.discount && (
                              <span className="text-xs text-green-600 ml-1">(-{reservation.discount}%)</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t">
                      <p className="text-xs text-muted-foreground">
                        Réservé le {new Date(reservation.createdAt).toLocaleDateString('fr-FR')}
                        {reservation.promoCode && (
                          <span className="ml-2">
                            Code promo: <span className="font-medium">{reservation.promoCode}</span>
                          </span>
                        )}
                      </p>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/hotels/${reservation.hotelId}`}>
                            Voir l&apos;hôtel
                          </Link>
                        </Button>
                        
                        {(reservation.status === 'pending' || reservation.status === 'confirmed') && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
                                <XCircle className="h-4 w-4 mr-1" />
                                Annuler
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Annuler la réservation ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Cette action est irréversible. Vous devrez effectuer une nouvelle réservation si vous changez d&apos;avis.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Non, garder</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleCancel(reservation.id)}>
                                  Oui, annuler
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
