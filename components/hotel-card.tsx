'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Hotel, HotelPromo } from '@/lib/types'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin, Wifi, Waves, Utensils, Percent } from 'lucide-react'
import { getHotelPromo } from '@/lib/store'

interface HotelCardProps {
  hotel: Hotel
}

export function HotelCard({ hotel }: HotelCardProps) {
  const [promo, setPromo] = useState<HotelPromo | null>(null)

  useEffect(() => {
    const hotelPromo = getHotelPromo(hotel.id)
    if (hotelPromo) {
      setPromo(hotelPromo)
    }
  }, [hotel.id])

  const discountedPrice = promo 
    ? Math.round(hotel.pricePerNight * (1 - promo.discountPercent / 100))
    : hotel.pricePerNight

  const renderStars = (count: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-3.5 w-3.5 ${i < count ? 'fill-accent text-accent' : 'text-muted'}`}
      />
    ))
  }

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
        return <Wifi className="h-3.5 w-3.5" />
      case 'piscine':
        return <Waves className="h-3.5 w-3.5" />
      case 'restaurant':
        return <Utensils className="h-3.5 w-3.5" />
      default:
        return null
    }
  }

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={hotel.images[0]}
          alt={hotel.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {promo && (
          <div className="absolute left-3 top-3">
            <Badge className="bg-accent text-accent-foreground gap-1">
              <Percent className="h-3 w-3" />
              -{promo.discountPercent}%
            </Badge>
          </div>
        )}
        <div className="absolute right-3 top-3">
          {promo ? (
            <div className="flex flex-col items-end gap-1">
              <Badge className="bg-muted/90 text-muted-foreground line-through text-xs">
                {hotel.pricePerNight}€
              </Badge>
              <Badge className="bg-primary/90 text-primary-foreground">
                {discountedPrice}€ / nuit
              </Badge>
            </div>
          ) : (
            <Badge className="bg-primary/90 text-primary-foreground">
              {hotel.pricePerNight}€ / nuit
            </Badge>
          )}
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center gap-1 mb-2">
          {renderStars(hotel.category)}
        </div>
        
        <h3 className="font-semibold text-lg text-foreground line-clamp-1">
          {hotel.name}
        </h3>

        {promo && (
          <div className="mt-1 px-2 py-1 bg-accent/10 rounded-md">
            <p className="text-xs font-medium text-accent">{promo.title}</p>
            <p className="text-xs text-muted-foreground line-clamp-1">{promo.description}</p>
          </div>
        )}
        
        <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span>{hotel.city}, {hotel.country}</span>
        </div>
        
        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            <span className="text-sm font-medium text-primary">{hotel.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">
            ({hotel.reviewCount} avis)
          </span>
        </div>
        
        <div className="flex flex-wrap gap-1.5 mt-3">
          {hotel.amenities.slice(0, 4).map((amenity) => (
            <Badge key={amenity} variant="secondary" className="text-xs gap-1">
              {getAmenityIcon(amenity)}
              {amenity}
            </Badge>
          ))}
          {hotel.amenities.length > 4 && (
            <Badge variant="secondary" className="text-xs">
              +{hotel.amenities.length - 4}
            </Badge>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <div className="flex gap-2 w-full">
          <Button variant="outline" size="sm" asChild className="flex-1">
            <Link href={`/hotels/${hotel.id}`}>
              Voir détail
            </Link>
          </Button>
          <Button size="sm" asChild className="flex-1">
            <Link href={`/hotels/${hotel.id}?book=true`}>
              Réserver maintenant
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
