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
import { useToast } from '@/hooks/use-toast'
import { Search, CheckCircle2, XCircle, Mail, Phone, Calendar } from 'lucide-react'
import type { User } from '@/lib/types'
import { getUsers, validateUser, getUserReservations } from '@/lib/store'

export default function AdminClientsPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    setUsers(getUsers().filter(u => u.role === 'client'))
  }, [])

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (filterStatus === 'validated') return matchesSearch && u.isValidated
    if (filterStatus === 'pending') return matchesSearch && !u.isValidated
    return matchesSearch
  })

  const handleValidate = (id: string) => {
    const result = validateUser(id)
    if (result) {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, isValidated: true } : u))
      toast({
        title: 'Client validé',
        description: 'Le client peut maintenant effectuer des réservations',
      })
    }
  }

  const getReservationCount = (userId: string) => {
    return getUserReservations(userId).length
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Clients</h1>
        <p className="text-muted-foreground">Gérez et validez vos clients</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher un client..."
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
                <SelectItem value="all">Tous les clients</SelectItem>
                <SelectItem value="validated">Validés</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary">
              {filteredUsers.length} client(s)
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Inscrit le</TableHead>
              <TableHead>Réservations</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-[120px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((client) => (
              <TableRow key={client.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{client.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {client.email}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  {client.phone ? (
                    <span className="flex items-center gap-1 text-sm">
                      <Phone className="h-3 w-3" />
                      {client.phone}
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-sm">Non renseigné</span>
                  )}
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-1 text-sm">
                    <Calendar className="h-3 w-3" />
                    {new Date(client.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {getReservationCount(client.id)} réservation(s)
                  </Badge>
                </TableCell>
                <TableCell>
                  {client.isValidated ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Validé
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-100 text-amber-800">
                      <XCircle className="h-3 w-3 mr-1" />
                      En attente
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {!client.isValidated && (
                    <Button
                      size="sm"
                      onClick={() => handleValidate(client.id)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Valider
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filteredUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Aucun client trouvé
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
