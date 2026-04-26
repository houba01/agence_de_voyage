'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Star, CheckCircle, XCircle, Trash2, Clock, MessageSquare } from 'lucide-react'
import type { Review } from '@/lib/types'
import { getReviews, approveReview, deleteReview, getHotels } from '@/lib/store'

export default function AdminReviewsPage() {
  const { toast } = useToast()
  const [reviews, setReviews] = useState<Review[]>([])
  const [hotels, setHotels] = useState<Record<string, string>>({})

  useEffect(() => {
    setReviews(getReviews())
    const hotelsList = getHotels()
    const hotelsMap: Record<string, string> = {}
    hotelsList.forEach(h => {
      hotelsMap[h.id] = h.name
    })
    setHotels(hotelsMap)
  }, [])

  const pendingReviews = reviews.filter(r => !r.isApproved)
  const approvedReviews = reviews.filter(r => r.isApproved)

  const handleApprove = (id: string) => {
    const result = approveReview(id)
    if (result) {
      setReviews(prev => prev.map(r => r.id === id ? { ...r, isApproved: true } : r))
      toast({
        title: 'Avis approuvé',
        description: 'L\'avis est maintenant visible pour tous les utilisateurs',
      })
    }
  }

  const handleDelete = (id: string) => {
    const success = deleteReview(id)
    if (success) {
      setReviews(prev => prev.filter(r => r.id !== id))
      toast({
        title: 'Avis supprimé',
        description: 'L\'avis a été supprimé définitivement',
      })
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderStars = (rating?: number) => {
    if (!rating) {
      return <span className="text-sm text-muted-foreground">-</span>
    }
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < rating ? 'fill-accent text-accent' : 'text-muted'}`}
          />
        ))}
      </div>
    )
  }

  const ReviewRow = ({ review, showActions = true }: { review: Review; showActions?: boolean }) => (
    <TableRow>
      <TableCell>
        <div>
          <p className="font-medium">{review.userName}</p>
          <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
        </div>
      </TableCell>
      <TableCell>
        <p className="font-medium text-sm">{hotels[review.hotelId] || 'Hôtel inconnu'}</p>
      </TableCell>
      <TableCell>{renderStars(review.rating)}</TableCell>
      <TableCell className="max-w-xs">
        {review.comment ? (
          <p className="text-sm text-muted-foreground line-clamp-2">{review.comment}</p>
        ) : (
          <span className="text-sm text-muted-foreground italic">Pas de commentaire</span>
        )}
      </TableCell>
      <TableCell>
        {review.isApproved ? (
          <Badge className="bg-green-100 text-green-700">Approuvé</Badge>
        ) : (
          <Badge className="bg-amber-100 text-amber-700">En attente</Badge>
        )}
      </TableCell>
      {showActions && (
        <TableCell>
          <div className="flex gap-1">
            {!review.isApproved && (
              <Button
                variant="ghost"
                size="icon"
                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                onClick={() => handleApprove(review.id)}
              >
                <CheckCircle className="h-4 w-4" />
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer cet avis ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible. L&apos;avis sera définitivement supprimé.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(review.id)}>
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </TableCell>
      )}
    </TableRow>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Avis</h1>
        <p className="text-muted-foreground">Modérez et gérez les avis clients</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{pendingReviews.length}</div>
            <p className="text-xs text-muted-foreground">avis à modérer</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Approuvés</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedReviews.length}</div>
            <p className="text-xs text-muted-foreground">avis publiés</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
            <Star className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(() => {
                const reviewsWithRating = approvedReviews.filter(r => r.rating)
                return reviewsWithRating.length > 0
                  ? (reviewsWithRating.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewsWithRating.length).toFixed(1)
                  : '-'
              })()}
            </div>
            <p className="text-xs text-muted-foreground">sur 5 étoiles</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="relative">
            En attente
            {pendingReviews.length > 0 && (
              <Badge className="ml-2 bg-amber-500 text-white">{pendingReviews.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved">Approuvés</TabsTrigger>
          <TabsTrigger value="all">Tous les avis</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Avis en attente de modération
              </CardTitle>
              <CardDescription>
                Ces avis doivent être approuvés avant d&apos;être visibles
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingReviews.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Hôtel</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Commentaire</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingReviews.map((review) => (
                      <ReviewRow key={review.id} review={review} />
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500 opacity-50" />
                  <p>Aucun avis en attente</p>
                  <p className="text-sm">Tous les avis ont été modérés</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Avis approuvés
              </CardTitle>
              <CardDescription>
                Ces avis sont visibles sur les fiches hôtels
              </CardDescription>
            </CardHeader>
            <CardContent>
              {approvedReviews.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Hôtel</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Commentaire</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedReviews.map((review) => (
                      <ReviewRow key={review.id} review={review} />
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun avis approuvé</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Tous les avis</CardTitle>
              <CardDescription>
                Liste complète de tous les avis
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reviews.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Hôtel</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Commentaire</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review) => (
                      <ReviewRow key={review.id} review={review} />
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun avis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
