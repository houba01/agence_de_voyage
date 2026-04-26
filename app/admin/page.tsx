'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Hotel, Users, Calendar, CreditCard, TrendingUp, 
  AlertCircle, ChevronRight, Tag
} from 'lucide-react'
import { getStatistics, getReservations, getUsers } from '@/lib/store'
import type { Reservation, User } from '@/lib/types'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<ReturnType<typeof getStatistics> | null>(null)
  const [recentReservations, setRecentReservations] = useState<Reservation[]>([])
  const [pendingUsers, setPendingUsers] = useState<User[]>([])

  useEffect(() => {
    setStats(getStatistics())
    setRecentReservations(
      getReservations()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
    )
    setPendingUsers(
      getUsers().filter(u => u.role === 'client' && !u.isValidated).slice(0, 5)
    )
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  const statusColors = {
    pending: '#f59e0b',
    confirmed: '#22c55e',
    cancelled: '#ef4444',
    completed: '#3b82f6',
  }

  const reservationStatusData = [
    { name: 'En attente', value: stats.pendingReservations, color: statusColors.pending },
    { name: 'Confirmées', value: stats.confirmedReservations, color: statusColors.confirmed },
    { name: 'Annulées', value: stats.cancelledReservations, color: statusColors.cancelled },
  ]

  const revenueByHotelData = Object.entries(stats.revenueByHotel).map(([name, revenue]) => ({
    name: name.length > 15 ? name.substring(0, 15) + '...' : name,
    revenue,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Vue d&apos;ensemble de votre activité</p>
      </div>

      {/* Alertes */}
      {(stats.pendingReservations > 0 || stats.pendingValidations > 0) && (
        <div className="flex flex-wrap gap-4">
          {stats.pendingReservations > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span className="text-sm text-amber-800">
                {stats.pendingReservations} réservation(s) en attente
              </span>
              <Button variant="link" size="sm" className="text-amber-700 p-0 h-auto" asChild>
                <Link href="/admin/reservations">Voir</Link>
              </Button>
            </div>
          )}
          {stats.pendingValidations > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 px-4 py-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-800">
                {stats.pendingValidations} client(s) à valider
              </span>
              <Button variant="link" size="sm" className="text-blue-700 p-0 h-auto" asChild>
                <Link href="/admin/clients">Valider</Link>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Hôtels actifs</CardTitle>
            <Hotel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalHotels}</div>
            <p className="text-xs text-muted-foreground">établissements disponibles</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClients}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingValidations > 0 && (
                <span className="text-amber-600">{stats.pendingValidations} en attente</span>
              )}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Réservations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReservations}</div>
            <p className="text-xs text-muted-foreground">
              {stats.confirmedReservations} confirmées
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Chiffre d&apos;affaires</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()}€</div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% ce mois
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Répartition des réservations</CardTitle>
            <CardDescription>Par statut</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reservationStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {reservationStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenus par hôtel</CardTitle>
            <CardDescription>Performance des établissements</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByHotelData} layout="vertical">
                  <XAxis type="number" tickFormatter={(v) => `${v}€`} />
                  <YAxis type="category" dataKey="name" width={100} />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    formatter={(value) => [`${value}€`, 'Revenus']}
                  />
                  <Bar dataKey="revenue" fill="var(--color-primary)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Dernières réservations</CardTitle>
              <CardDescription>Les 5 plus récentes</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/reservations">
                Voir tout <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentReservations.map((reservation) => (
                <div key={reservation.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{reservation.hotelName}</p>
                    <p className="text-sm text-muted-foreground">
                      {reservation.userName} - {reservation.totalPrice}€
                    </p>
                  </div>
                  <Badge 
                    className={
                      reservation.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      reservation.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      reservation.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }
                  >
                    {reservation.status === 'confirmed' ? 'Confirmée' :
                     reservation.status === 'pending' ? 'En attente' :
                     reservation.status === 'cancelled' ? 'Annulée' : 'Terminée'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Clients à valider</CardTitle>
              <CardDescription>En attente de validation</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/clients">
                Voir tout <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {pendingUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Aucun client en attente de validation
              </p>
            ) : (
              <div className="space-y-4">
                {pendingUsers.map((client) => (
                  <div key={client.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.email}</p>
                    </div>
                    <Badge variant="outline" className="text-amber-600 border-amber-300">
                      En attente
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Button asChild>
            <Link href="/admin/hotels/nouveau">
              <Hotel className="h-4 w-4 mr-2" />
              Ajouter un hôtel
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/promos">
              <Tag className="h-4 w-4 mr-2" />
              Gérer les promotions
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/clients">
              <Users className="h-4 w-4 mr-2" />
              Valider les clients
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
