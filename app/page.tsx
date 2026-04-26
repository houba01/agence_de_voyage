'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { HotelCard } from '@/components/hotel-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Star, Shield, Clock, Percent, ArrowRight, User } from 'lucide-react'
import type { Hotel, HotelPromo, Review } from '@/lib/types'
import { getHotels, getActiveHotelPromos, getReviews } from '@/lib/store'

export default function HomePage() {
  const [featuredHotels, setFeaturedHotels] = useState<Hotel[]>([])
  const [activePromos, setActivePromos] = useState<HotelPromo[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hotelsMap, setHotelsMap] = useState<Map<string, Hotel>>(new Map())

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)

      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const hotels = getHotels()
        const hotelsMap = new Map(hotels.map(hotel => [hotel.id, hotel]))

        setHotelsMap(hotelsMap)
        setFeaturedHotels(hotels.filter((h) => h.isActive).slice(0, 6))
        setActivePromos(getActiveHotelPromos())
        setReviews(getReviews().filter((r) => r.isApproved).slice(0, 6))
      } catch (error) {
        console.error('Error loading data:', error)
        // Could set an error state here
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="space-y-6">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
                  Trouvez l&apos;hôtel parfait pour votre séjour
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground text-pretty">
                  Découvrez notre sélection exclusive d&apos;hôtels dans les plus belles destinations de Tunisie.
                  Réservez en quelques clics et profitez de tarifs privilégiés.
                </p>
              </div>

              <div className="relative hidden lg:block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl">
                  <Image
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
                    alt="Hôtel de luxe"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>

                <div className="absolute -bottom-6 -left-6 rounded-xl border border-border bg-card p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Star className="h-6 w-6 fill-primary text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">4.8+</p>
                      <p className="text-sm text-muted-foreground">Note moyenne</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Avantages */}
        <section className="border-y border-border bg-card py-16">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 sm:grid-cols-3">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Hôtels de qualité</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Une sélection rigoureuse des meilleurs établissements
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Réservation sécurisée</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Paiement protégé et confirmation immédiate
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Annulation flexible</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Modifiez ou annulez votre réservation facilement
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Promotions en cours */}
        {activePromos.length > 0 && (
          <section className="bg-gradient-to-r from-accent/10 via-accent/5 to-background py-16">
            <div className="container mx-auto px-4">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <Badge className="mb-2 bg-accent text-accent-foreground">
                    <Percent className="mr-1 h-3 w-3" />
                    Offres spéciales
                  </Badge>
                  <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                    Promotions en cours
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    Profitez de nos meilleures offres du moment
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {activePromos.slice(0, 3).map((promo) => (
                  <Link key={promo.id} href={`/hotels/${promo.hotelId}`}>
                    <Card className="group cursor-pointer overflow-hidden transition-all hover:border-accent/50 hover:shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Badge className="mb-3 bg-accent/20 text-accent">
                              -{promo.discountPercent}%
                            </Badge>
                            <h3 className="text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                              {promo.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {promo.hotelName}
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {promo.description}
                            </p>
                          </div>

                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                            <ArrowRight className="h-5 w-5" />
                          </div>
                        </div>

                        <p className="mt-4 text-xs text-muted-foreground">
                          Jusqu&apos;au{' '}
                          {new Date(promo.validUntil).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Hôtels en vedette */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                  Nos hôtels en vedette
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Découvrez notre sélection des meilleurs établissements
                </p>
              </div>

              <Button variant="outline" asChild>
                <Link href="/hotels">Voir tout</Link>
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-[4/3] w-full" />
                      <CardContent className="p-4">
                        <Skeleton className="mb-2 h-4 w-3/4" />
                        <Skeleton className="mb-2 h-4 w-1/2" />
                        <Skeleton className="mb-2 h-4 w-full" />
                        <div className="mt-4 flex gap-2">
                          <Skeleton className="h-8 flex-1" />
                          <Skeleton className="h-8 flex-1" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                : featuredHotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}
            </div>
          </div>
        </section>

        {/* Avis clients */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                  Avis de nos clients
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Découvrez les expériences de voyageurs satisfaits
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <Skeleton className="h-12 w-12 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <div className="flex gap-1">
                              {Array.from({ length: 5 }).map((_, j) => (
                                <Skeleton key={j} className="h-4 w-4" />
                              ))}
                            </div>
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-3 w-1/2" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                : reviews.map((review, index) => {
                    // Noms tunisiens/français personnalisés
                    const tunisianNames = ['Ons B.', 'Yassine K.', 'Mariem S.', 'Ahmed J.', 'Amal G.', 'Sofiane M.']
                    const customName = tunisianNames[index] || review.userName

                    return (
                      <Card key={review.id} className="shadow-lg transition-shadow hover:shadow-xl">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                              <User className="h-6 w-6 text-primary" />
                            </div>

                            <div className="flex-1">
                              <div className="mb-2 flex items-center gap-2">
                                <h4 className="font-semibold text-foreground">{customName}</h4>
                                <div className="flex items-center gap-1">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < (review.rating || 0)
                                          ? 'fill-accent text-accent'
                                          : 'text-muted'
                                      }`}
                                    />
                                  ))}
                                  <span className="ml-1 text-sm text-muted-foreground">
                                    {review.rating || 0}/5
                                  </span>
                                </div>
                              </div>

                              {review.comment && (
                                <p className="mb-3 line-clamp-3 text-sm text-muted-foreground">
                                  {review.comment}
                                </p>
                              )}

                              <p className="text-xs text-muted-foreground">
                                Hôtel {hotelsMap.get(review.hotelId)?.name || 'Inconnu'}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}