'use client'

import { useState, useEffect, useMemo, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { HotelCard } from '@/components/hotel-card'
import { SearchFilters } from '@/components/search-filters'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Hotel as HotelIcon } from 'lucide-react'
import type { Hotel } from '@/lib/types'
import { getHotels } from '@/lib/store'

function HotelsContent() {
  const searchParams = useSearchParams()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [sortBy, setSortBy] = useState('rating')

  useEffect(() => {
    setHotels(getHotels().filter(h => h.isActive))
  }, [])

  const filteredHotels = useMemo(() => {
    let result = [...hotels]
    
    // Filtre par recherche texte
    const query = searchParams.get('q')?.toLowerCase()
    if (query) {
      result = result.filter(h => 
        h.name.toLowerCase().includes(query) ||
        h.description.toLowerCase().includes(query)
      )
    }
    
    // Filtre par ville
    const city = searchParams.get('city')
    if (city && city !== 'all') {
      result = result.filter(h => h.city === city)
    }
    
    // Filtre par prix
    const minPrice = Number(searchParams.get('minPrice')) || 0
    const maxPrice = Number(searchParams.get('maxPrice')) || 99999
    result = result.filter(h => h.pricePerNight >= minPrice && h.pricePerNight <= maxPrice)
    
    // Filtre par note
    const minRating = Number(searchParams.get('minRating')) || 0
    if (minRating > 0) {
      result = result.filter(h => h.rating >= minRating)
    }
    
    // Filtre par catégories
    const categories = searchParams.get('categories')?.split(',').map(Number).filter(Boolean)
    if (categories && categories.length > 0) {
      result = result.filter(h => categories.includes(h.category))
    }
    
    // Filtre par équipements
    const amenities = searchParams.get('amenities')?.split(',').filter(Boolean)
    if (amenities && amenities.length > 0) {
      result = result.filter(h => 
        amenities.every(a => h.amenities.includes(a))
      )
    }
    
    // Tri
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.pricePerNight - b.pricePerNight)
        break
      case 'price-desc':
        result.sort((a, b) => b.pricePerNight - a.pricePerNight)
        break
      case 'rating':
        result.sort((a, b) => b.rating - a.rating)
        break
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
    }
    
    return result
  }, [hotels, searchParams, sortBy])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Nos hôtels</h1>
            <p className="mt-2 text-muted-foreground">
              Découvrez notre sélection d&apos;établissements de qualité
            </p>
          </div>
          
          {/* Filtres */}
          <div className="mb-8">
            <SearchFilters />
          </div>
          
          {/* Résultats */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredHotels.length} hôtel{filteredHotels.length > 1 ? 's' : ''} trouvé{filteredHotels.length > 1 ? 's' : ''}
            </p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Meilleures notes</SelectItem>
                <SelectItem value="price-asc">Prix croissant</SelectItem>
                <SelectItem value="price-desc">Prix décroissant</SelectItem>
                <SelectItem value="name">Nom A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {filteredHotels.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <HotelIcon className="h-16 w-16 mx-auto text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Aucun hôtel trouvé
              </h3>
              <p className="mt-2 text-muted-foreground">
                Essayez de modifier vos critères de recherche
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function HotelsPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    }>
      <HotelsContent />
    </Suspense>
  )
}
