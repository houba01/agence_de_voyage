'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, EyeOff, Star } from 'lucide-react'
import type { Hotel } from '@/lib/types'
import { getHotels, deleteHotel, updateHotel } from '@/lib/store'

export default function AdminHotelsPage() {
  const { toast } = useToast()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    setHotels(getHotels())
  }, [])

  const filteredHotels = hotels.filter(h =>
    h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.city.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDelete = (id: string) => {
    const success = deleteHotel(id)
    if (success) {
      setHotels(prev => prev.filter(h => h.id !== id))
      toast({
        title: 'Hôtel supprimé',
        description: 'L\'hôtel a été supprimé avec succès',
      })
    }
  }

  const handleToggleActive = (id: string, isActive: boolean) => {
    const result = updateHotel(id, { isActive: !isActive })
    if (result) {
      setHotels(prev => prev.map(h => h.id === id ? { ...h, isActive: !isActive } : h))
      toast({
        title: isActive ? 'Hôtel désactivé' : 'Hôtel activé',
        description: `L'hôtel est maintenant ${isActive ? 'masqué' : 'visible'}`,
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hôtels</h1>
          <p className="text-muted-foreground">Gérez votre catalogue d&apos;hôtels</p>
        </div>
        <Button asChild>
          <Link href="/admin/hotels/nouveau">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un hôtel
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher un hôtel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">
              {filteredHotels.length} hôtel(s)
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hôtel</TableHead>
              <TableHead>Ville</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Prix/nuit</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredHotels.map((hotel) => (
              <TableRow key={hotel.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-14 overflow-hidden rounded">
                      <Image
                        src={hotel.images[0]}
                        alt={hotel.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <span className="font-medium">{hotel.name}</span>
                  </div>
                </TableCell>
                <TableCell>{hotel.city}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {hotel.category}
                    <Star className="h-3 w-3 fill-accent text-accent" />
                  </div>
                </TableCell>
                <TableCell>{hotel.pricePerNight}€</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    {hotel.rating}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={hotel.isActive ? 'default' : 'secondary'}>
                    {hotel.isActive ? 'Actif' : 'Inactif'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/hotels/${hotel.id}`}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleActive(hotel.id, hotel.isActive)}>
                        {hotel.isActive ? (
                          <>
                            <EyeOff className="h-4 w-4 mr-2" />
                            Désactiver
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 mr-2" />
                            Activer
                          </>
                        )}
                      </DropdownMenuItem>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer cet hôtel ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action est irréversible. L&apos;hôtel et toutes ses données seront supprimés.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(hotel.id)}>
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
