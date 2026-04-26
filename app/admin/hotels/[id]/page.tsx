'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { ChevronLeft, Plus, Trash2, Save } from 'lucide-react'
import { getHotel, updateHotel } from '@/lib/store'
import { cities, allAmenities } from '@/lib/data'
import { Checkbox } from '@/components/ui/checkbox'
import type { Hotel, RoomType } from '@/lib/types'

export default function EditHotelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()

  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(3)
  const [pricePerNight, setPricePerNight] = useState(100)
  const [images, setImages] = useState([''])
  const [amenities, setAmenities] = useState<string[]>([])
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([])
  const [isActive, setIsActive] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const hotelData = getHotel(id)
    if (hotelData) {
      setHotel(hotelData)
      setName(hotelData.name)
      setCity(hotelData.city)
      setAddress(hotelData.address)
      setDescription(hotelData.description)
      setCategory(hotelData.category)
      setPricePerNight(hotelData.pricePerNight)
      setImages(hotelData.images)
      setAmenities(hotelData.amenities)
      setRoomTypes(hotelData.roomTypes)
      setIsActive(hotelData.isActive)
    }
  }, [id])

  const handleAddImage = () => {
    setImages([...images, ''])
  }

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...images]
    newImages[index] = value
    setImages(newImages)
  }

  const handleAddRoom = () => {
    setRoomTypes([...roomTypes, { 
      id: `room-${Date.now()}`,
      name: '', 
      description: '', 
      capacity: 2, 
      pricePerNight: 100, 
      totalRooms: 10, 
      amenities: [] 
    }])
  }

  const handleRemoveRoom = (index: number) => {
    setRoomTypes(roomTypes.filter((_, i) => i !== index))
  }

  const handleRoomChange = (index: number, field: keyof RoomType, value: string | number | string[]) => {
    const newRooms = [...roomTypes]
    newRooms[index] = { ...newRooms[index], [field]: value }
    setRoomTypes(newRooms)
  }

  const handleAmenityToggle = (amenity: string) => {
    setAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const filteredImages = images.filter(img => img.trim() !== '')
    if (filteredImages.length === 0) {
      toast({
        title: 'Erreur',
        description: 'Ajoutez au moins une image',
        variant: 'destructive',
      })
      setIsSaving(false)
      return
    }

    const validRooms = roomTypes.filter(r => r.name.trim() !== '')
    if (validRooms.length === 0) {
      toast({
        title: 'Erreur',
        description: 'Ajoutez au moins un type de chambre',
        variant: 'destructive',
      })
      setIsSaving(false)
      return
    }

    const result = updateHotel(id, {
      name,
      city,
      address,
      description,
      category,
      pricePerNight,
      images: filteredImages,
      amenities,
      roomTypes: validRooms,
      isActive,
    })

    if (result) {
      toast({
        title: 'Hôtel modifié',
        description: 'Les modifications ont été enregistrées',
      })
      router.push('/admin/hotels')
    } else {
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue',
        variant: 'destructive',
      })
    }

    setIsSaving(false)
  }

  if (!hotel) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/hotels">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Modifier l&apos;hôtel</h1>
          <p className="text-muted-foreground">{hotel.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations générales */}
        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
            <CardDescription>Données de base de l&apos;établissement</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l&apos;hôtel *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie *</Label>
                <Select value={String(category)} onValueChange={(v) => setCategory(Number(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} étoile{n > 1 ? 's' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="city">Ville *</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une ville" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Prix de base par nuit (€) *</Label>
                <Input
                  id="price"
                  type="number"
                  min={1}
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse complète *</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label htmlFor="active">Hôtel actif (visible sur le site)</Label>
            </div>
          </CardContent>
        </Card>

        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle>Images</CardTitle>
            <CardDescription>URLs des photos de l&apos;établissement</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {images.map((image, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={image}
                  onChange={(e) => handleImageChange(index, e.target.value)}
                />
                {images.length > 1 && (
                  <Button type="button" variant="outline" size="icon" onClick={() => handleRemoveImage(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" onClick={handleAddImage}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une image
            </Button>
          </CardContent>
        </Card>

        {/* Équipements */}
        <Card>
          <CardHeader>
            <CardTitle>Équipements</CardTitle>
            <CardDescription>Services disponibles dans l&apos;établissement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {allAmenities.map((amenity) => (
                <div key={amenity} className="flex items-center space-x-2">
                  <Checkbox
                    id={`amenity-${amenity}`}
                    checked={amenities.includes(amenity)}
                    onCheckedChange={() => handleAmenityToggle(amenity)}
                  />
                  <Label htmlFor={`amenity-${amenity}`} className="text-sm font-normal cursor-pointer">
                    {amenity}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Types de chambres */}
        <Card>
          <CardHeader>
            <CardTitle>Types de chambres</CardTitle>
            <CardDescription>Configurez les différentes catégories de chambres</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {roomTypes.map((room, index) => (
              <div key={room.id} className="space-y-4 p-4 border rounded-lg">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Chambre {index + 1}</h4>
                  {roomTypes.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveRoom(index)}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Supprimer
                    </Button>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Nom *</Label>
                    <Input
                      value={room.name}
                      onChange={(e) => handleRoomChange(index, 'name', e.target.value)}
                      placeholder="Ex: Chambre Deluxe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Prix par nuit (€) *</Label>
                    <Input
                      type="number"
                      min={1}
                      value={room.pricePerNight}
                      onChange={(e) => handleRoomChange(index, 'pricePerNight', Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Capacité (personnes) *</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={room.capacity}
                      onChange={(e) => handleRoomChange(index, 'capacity', Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nombre de chambres *</Label>
                    <Input
                      type="number"
                      min={1}
                      value={room.totalRooms}
                      onChange={(e) => handleRoomChange(index, 'totalRooms', Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={room.description}
                    onChange={(e) => handleRoomChange(index, 'description', e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={handleAddRoom}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un type de chambre
            </Button>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button type="submit" disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            Enregistrer
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Annuler
          </Button>
        </div>
      </form>
    </div>
  )
}
