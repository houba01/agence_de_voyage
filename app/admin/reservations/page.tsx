'use client'

import { useState, useEffect } from 'react'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import { 
  Search, MoreHorizontal, CheckCircle2, XCircle, 
  Calendar, User, Hotel, CreditCard
} from 'lucide-react'
import type { Reservation } from '@/lib/types'
import { getReservations, updateReservation } from '@/lib/store'

const statusConfig = {
  pending: { label: 'En attente', class: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmée', class: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Annulée', class: 'bg-red-100 text-red-800' },
  completed: { label: 'Terminée', class: 'bg-blue-100 text-blue-800' },
}

export default function AdminReservationsPage() {
  const { toast } = useToast()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    setReservations(
      getReservations().sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    )
  }, [])

  const filteredReservations = reservations.filter(r => {
    const matchesSearch = r.hotelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.userName.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (filterStatus !== 'all') return matchesSearch && r.status === filterStatus
    return matchesSearch
  })

  const handleStatusChange = (id: string, status: Reservation['status']) => {
    const result = updateReservation(id, { status })
    if (result) {
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r))
      toast({
        title: 'Statut mis à jour',
        description: `La réservation est maintenant "${statusConfig[status].label}"`,
      })
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Réservations</h1>
        <p className="text-muted-foreground">Gérez toutes les réservations</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher une réservation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="confirmed">Confirmées</SelectItem>
                <SelectItem value="cancelled">Annulées</SelectItem>
                <SelectItem value="completed">Terminées</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary">
              {filteredReservations.length} réservation(s)
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hôtel</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReservations.map((reservation) => (
              <TableRow key={reservation.id}>
                <TableCell>
                  <div>
                    <p className="font-medium flex items-center gap-1">
                      <Hotel className="h-3 w-3" />
                      {reservation.hotelName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {reservation.roomTypeName}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3 text-muted-foreground" />
                    {reservation.userName}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {reservation.guests} voyageur(s)
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">
                      {formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {calculateNights(reservation.checkIn, reservation.checkOut)} nuit(s)
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 font-medium">
                    <CreditCard className="h-3 w-3 text-muted-foreground" />
                    {reservation.totalPrice}€
                  </div>
                  {reservation.promoCode && (
                    <p className="text-xs text-green-600">
                      Code: {reservation.promoCode} (-{reservation.discount}%)
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={statusConfig[reservation.status].class}>
                    {statusConfig[reservation.status].label}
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
                      {reservation.status === 'pending' && (
                        <>
                          <DropdownMenuItem onClick={() => handleStatusChange(reservation.id, 'confirmed')}>
                            <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                            Confirmer
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(reservation.id, 'cancelled')}>
                            <XCircle className="h-4 w-4 mr-2 text-red-600" />
                            Annuler
                          </DropdownMenuItem>
                        </>
                      )}
                      {reservation.status === 'confirmed' && (
                        <>
                          <DropdownMenuItem onClick={() => handleStatusChange(reservation.id, 'completed')}>
                            <CheckCircle2 className="h-4 w-4 mr-2 text-blue-600" />
                            Marquer terminée
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(reservation.id, 'cancelled')}>
                            <XCircle className="h-4 w-4 mr-2 text-red-600" />
                            Annuler
                          </DropdownMenuItem>
                        </>
                      )}
                      {(reservation.status === 'cancelled' || reservation.status === 'completed') && (
                        <DropdownMenuItem disabled>
                          Aucune action disponible
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filteredReservations.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Aucune réservation trouvée
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
