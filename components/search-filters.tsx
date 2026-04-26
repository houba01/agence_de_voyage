'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { cities, allAmenities } from '@/lib/data'

interface SearchFiltersProps {
  onSearch?: () => void
}

export function SearchFilters({ onSearch }: SearchFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(searchParams.get('minPrice')) || 0,
    Number(searchParams.get('maxPrice')) || 1500
  ])
  const [minRating, setMinRating] = useState(Number(searchParams.get('minRating')) || 0)
  const [categories, setCategories] = useState<number[]>(
    searchParams.get('categories')?.split(',').map(Number).filter(Boolean) || []
  )
  const [amenities, setAmenities] = useState<string[]>(
    searchParams.get('amenities')?.split(',').filter(Boolean) || []
  )
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '')
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '')
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2)

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (city) params.set('city', city)
    if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]))
    if (priceRange[1] < 1500) params.set('maxPrice', String(priceRange[1]))
    if (minRating > 0) params.set('minRating', String(minRating))
    if (categories.length > 0) params.set('categories', categories.join(','))
    if (amenities.length > 0) params.set('amenities', amenities.join(','))
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    if (guests !== 2) params.set('guests', String(guests))
    
    router.push(`/hotels?${params.toString()}`)
    onSearch?.()
  }

  const handleCategoryToggle = (cat: number) => {
    setCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    )
  }

  const handleAmenityToggle = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
  }

  const clearFilters = () => {
    setQuery('')
    setCity('')
    setPriceRange([0, 1500])
    setMinRating(0)
    setCategories([])
    setAmenities([])
    setCheckIn('')
    setCheckOut('')
    setGuests(2)
    router.push('/hotels')
  }

  const hasActiveFilters = query || city || priceRange[0] > 0 || priceRange[1] < 1500 || 
    minRating > 0 || categories.length > 0 || amenities.length > 0 || checkIn || checkOut || guests !== 2

  return (
    <div className="space-y-4">
      {/* Barre de recherche simple */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher un hôtel..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10"
          />
        </div>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Toutes les villes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les villes</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleSearch}>
          <Search className="h-4 w-4 mr-2" />
          Rechercher
        </Button>
        
        {/* Filtres avancés (mobile) */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="relative">
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Filtres</span>
              {hasActiveFilters && (
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-primary" />
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filtres avancés</SheetTitle>
              <SheetDescription>
                Affinez votre recherche pour trouver l&apos;hôtel idéal
              </SheetDescription>
            </SheetHeader>
            
            <div className="space-y-6 py-6">
              {/* Dates */}
              <div className="space-y-3">
                <Label>Dates de séjour</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Arrivée</Label>
                    <Input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Départ</Label>
                    <Input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Voyageurs */}
              <div className="space-y-3">
                <Label>Nombre de voyageurs</Label>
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

              {/* Prix */}
              <div className="space-y-3">
                <Label>Prix par nuit: {priceRange[0]}€ - {priceRange[1]}€</Label>
                <Slider
                  value={priceRange}
                  onValueChange={(v) => setPriceRange(v as [number, number])}
                  max={1500}
                  step={10}
                  className="py-2"
                />
              </div>

              {/* Note minimum */}
              <div className="space-y-3">
                <Label>Note minimum: {minRating > 0 ? `${minRating}/5` : 'Toutes'}</Label>
                <Slider
                  value={[minRating]}
                  onValueChange={(v) => setMinRating(v[0])}
                  max={5}
                  step={0.5}
                  className="py-2"
                />
              </div>

              {/* Catégories */}
              <div className="space-y-3">
                <Label>Catégories</Label>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((cat) => (
                    <Button
                      key={cat}
                      variant={categories.includes(cat) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleCategoryToggle(cat)}
                    >
                      {cat} étoile{cat > 1 ? 's' : ''}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Équipements */}
              <div className="space-y-3">
                <Label>Équipements</Label>
                <div className="grid grid-cols-2 gap-2">
                  {allAmenities.map((amenity) => (
                    <div key={amenity} className="flex items-center space-x-2">
                      <Checkbox
                        id={amenity}
                        checked={amenities.includes(amenity)}
                        onCheckedChange={() => handleAmenityToggle(amenity)}
                      />
                      <Label htmlFor={amenity} className="text-sm font-normal cursor-pointer">
                        {amenity}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={handleSearch} className="flex-1">
                  Appliquer
                </Button>
                {hasActiveFilters && (
                  <Button variant="outline" onClick={clearFilters}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Tags des filtres actifs */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {city && (
            <Button variant="secondary" size="sm" onClick={() => { setCity(''); handleSearch() }}>
              {city} <X className="ml-1 h-3 w-3" />
            </Button>
          )}
          {categories.map((cat) => (
            <Button key={cat} variant="secondary" size="sm" onClick={() => handleCategoryToggle(cat)}>
              {cat} étoiles <X className="ml-1 h-3 w-3" />
            </Button>
          ))}
          {minRating > 0 && (
            <Button variant="secondary" size="sm" onClick={() => { setMinRating(0); handleSearch() }}>
              Note min: {minRating} <X className="ml-1 h-3 w-3" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Effacer tout
          </Button>
        </div>
      )}
    </div>
  )
}
