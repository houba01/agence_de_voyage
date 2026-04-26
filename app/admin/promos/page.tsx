'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import { useToast } from '@/hooks/use-toast'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Pencil, Trash2, Tag, Percent, Calendar, Users, Building2, Sparkles } from 'lucide-react'
import type { Promo, HotelPromo, Hotel } from '@/lib/types'
import { 
  getPromos, addPromo, updatePromo, deletePromo,
  getHotelPromos, addHotelPromo, updateHotelPromo, deleteHotelPromo,
  getHotels
} from '@/lib/store'

export default function AdminPromosPage() {
  const { toast } = useToast()
  const [promos, setPromos] = useState<Promo[]>([])
  const [hotelPromos, setHotelPromos] = useState<HotelPromo[]>([])
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false)
  const [isHotelDialogOpen, setIsHotelDialogOpen] = useState(false)
  const [editingPromo, setEditingPromo] = useState<Promo | null>(null)
  const [editingHotelPromo, setEditingHotelPromo] = useState<HotelPromo | null>(null)

  // Form state for code promos
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [discountPercent, setDiscountPercent] = useState(10)
  const [validFrom, setValidFrom] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [usageLimit, setUsageLimit] = useState(100)
  const [isActive, setIsActive] = useState(true)
  const [selectedHotelIds, setSelectedHotelIds] = useState<string[]>([])

  // Form state for hotel promos
  const [selectedHotelId, setSelectedHotelId] = useState('')
  const [promoTitle, setPromoTitle] = useState('')
  const [promoDescription, setPromoDescription] = useState('')
  const [hotelDiscountPercent, setHotelDiscountPercent] = useState(15)
  const [hotelValidFrom, setHotelValidFrom] = useState('')
  const [hotelValidUntil, setHotelValidUntil] = useState('')
  const [hotelIsActive, setHotelIsActive] = useState(true)

  useEffect(() => {
    setPromos(getPromos())
    setHotelPromos(getHotelPromos())
    setHotels(getHotels())
  }, [])

  const resetCodeForm = () => {
    setCode('')
    setDescription('')
    setDiscountPercent(10)
    setValidFrom('')
    setValidUntil('')
    setUsageLimit(100)
    setIsActive(true)
    setSelectedHotelIds([])
    setEditingPromo(null)
  }

  const resetHotelForm = () => {
    setSelectedHotelId('')
    setPromoTitle('')
    setPromoDescription('')
    setHotelDiscountPercent(15)
    setHotelValidFrom('')
    setHotelValidUntil('')
    setHotelIsActive(true)
    setEditingHotelPromo(null)
  }

  const openCreateCodeDialog = () => {
    resetCodeForm()
    setIsCodeDialogOpen(true)
  }

  const openEditCodeDialog = (promo: Promo) => {
    setEditingPromo(promo)
    setCode(promo.code)
    setDescription(promo.description)
    setDiscountPercent(promo.discountPercent)
    setValidFrom(promo.validFrom)
    setValidUntil(promo.validUntil)
    setUsageLimit(promo.usageLimit)
    setIsActive(promo.isActive)
    setSelectedHotelIds(promo.hotelIds || [])
    setIsCodeDialogOpen(true)
  }

  const openCreateHotelDialog = () => {
    resetHotelForm()
    setIsHotelDialogOpen(true)
  }

  const openEditHotelDialog = (promo: HotelPromo) => {
    setEditingHotelPromo(promo)
    setSelectedHotelId(promo.hotelId)
    setPromoTitle(promo.title)
    setPromoDescription(promo.description)
    setHotelDiscountPercent(promo.discountPercent)
    setHotelValidFrom(promo.validFrom)
    setHotelValidUntil(promo.validUntil)
    setHotelIsActive(promo.isActive)
    setIsHotelDialogOpen(true)
  }

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingPromo) {
      const result = updatePromo(editingPromo.id, {
        code: code.toUpperCase(),
        description,
        discountPercent,
        validFrom,
        validUntil,
        usageLimit,
        isActive,
        hotelIds: selectedHotelIds,
      })
      if (result) {
        setPromos(prev => prev.map(p => p.id === editingPromo.id ? result : p))
        toast({
          title: 'Code promo modifié',
          description: 'Les modifications ont été enregistrées',
        })
      }
    } else {
      const newPromo = addPromo({
        code: code.toUpperCase(),
        description,
        discountPercent,
        validFrom,
        validUntil,
        usageLimit,
        usageCount: 0,
        isActive,
        hotelIds: selectedHotelIds,
      })
      setPromos(prev => [...prev, newPromo])
      toast({
        title: 'Code promo créé',
        description: `Le code ${newPromo.code} est maintenant actif`,
      })
    }

    setIsCodeDialogOpen(false)
    resetCodeForm()
  }

  const handleHotelSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const hotel = hotels.find(h => h.id === selectedHotelId)
    if (!hotel) return

    if (editingHotelPromo) {
      const result = updateHotelPromo(editingHotelPromo.id, {
        hotelId: selectedHotelId,
        hotelName: hotel.name,
        title: promoTitle,
        description: promoDescription,
        discountPercent: hotelDiscountPercent,
        validFrom: hotelValidFrom,
        validUntil: hotelValidUntil,
        isActive: hotelIsActive,
      })
      if (result) {
        setHotelPromos(prev => prev.map(p => p.id === editingHotelPromo.id ? result : p))
        toast({
          title: 'Promotion modifiée',
          description: 'Les modifications ont été enregistrées',
        })
      }
    } else {
      const newPromo = addHotelPromo({
        hotelId: selectedHotelId,
        hotelName: hotel.name,
        title: promoTitle,
        description: promoDescription,
        discountPercent: hotelDiscountPercent,
        validFrom: hotelValidFrom,
        validUntil: hotelValidUntil,
        isActive: hotelIsActive,
      })
      setHotelPromos(prev => [...prev, newPromo])
      toast({
        title: 'Promotion créée',
        description: `La promotion pour ${hotel.name} est maintenant active`,
      })
    }

    setIsHotelDialogOpen(false)
    resetHotelForm()
  }

  const handleDeleteCode = (id: string) => {
    const success = deletePromo(id)
    if (success) {
      setPromos(prev => prev.filter(p => p.id !== id))
      toast({
        title: 'Code supprimé',
        description: 'Le code promo a été supprimé',
      })
    }
  }

  const handleDeleteHotelPromo = (id: string) => {
    const success = deleteHotelPromo(id)
    if (success) {
      setHotelPromos(prev => prev.filter(p => p.id !== id))
      toast({
        title: 'Promotion supprimée',
        description: 'La promotion hôtel a été supprimée',
      })
    }
  }

  const handleToggleCodeActive = (promo: Promo) => {
    const result = updatePromo(promo.id, { isActive: !promo.isActive })
    if (result) {
      setPromos(prev => prev.map(p => p.id === promo.id ? { ...p, isActive: !p.isActive } : p))
      toast({
        title: promo.isActive ? 'Code désactivé' : 'Code activé',
      })
    }
  }

  const handleToggleHotelActive = (promo: HotelPromo) => {
    const result = updateHotelPromo(promo.id, { isActive: !promo.isActive })
    if (result) {
      setHotelPromos(prev => prev.map(p => p.id === promo.id ? { ...p, isActive: !p.isActive } : p))
      toast({
        title: promo.isActive ? 'Promotion désactivée' : 'Promotion activée',
      })
    }
  }

  const isExpired = (validUntil: string) => {
    return new Date(validUntil) < new Date()
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Promotions</h1>
        <p className="text-muted-foreground">Gérez les offres promotionnelles</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Promos Hôtels</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {hotelPromos.filter(p => p.isActive && !isExpired(p.validUntil)).length}
            </div>
            <p className="text-xs text-muted-foreground">offres actives</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Codes Promo</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {promos.filter(p => p.isActive && !isExpired(p.validUntil)).length}
            </div>
            <p className="text-xs text-muted-foreground">codes actifs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Utilisations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {promos.reduce((sum, p) => sum + p.usageCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground">codes utilisés</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Réduction max</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.max(...hotelPromos.map(p => p.discountPercent), 0)}%
            </div>
            <p className="text-xs text-muted-foreground">meilleure offre</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="hotel-promos" className="space-y-4">
        <TabsList>
          <TabsTrigger value="hotel-promos" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Promotions Hôtels
          </TabsTrigger>
          <TabsTrigger value="codes" className="gap-2">
            <Tag className="h-4 w-4" />
            Codes Promo
          </TabsTrigger>
        </TabsList>

        {/* Hotel Promos Tab */}
        <TabsContent value="hotel-promos">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Promotions par Hôtel</CardTitle>
                <CardDescription>
                  Ces promotions sont affichées directement sur les cartes et pages des hôtels
                </CardDescription>
              </div>
              <Dialog open={isHotelDialogOpen} onOpenChange={setIsHotelDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateHotelDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle promotion
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {editingHotelPromo ? 'Modifier la promotion' : 'Nouvelle promotion hôtel'}
                    </DialogTitle>
                    <DialogDescription>
                      Cette promotion sera affichée sur la fiche de l&apos;hôtel sélectionné
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleHotelSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="hotel">Hôtel *</Label>
                      <Select value={selectedHotelId} onValueChange={setSelectedHotelId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un hôtel" />
                        </SelectTrigger>
                        <SelectContent>
                          {hotels.filter(h => h.isActive).map((hotel) => (
                            <SelectItem key={hotel.id} value={hotel.id}>
                              {hotel.name} - {hotel.city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="title">Titre de l&apos;offre *</Label>
                        <Input
                          id="title"
                          value={promoTitle}
                          onChange={(e) => setPromoTitle(e.target.value)}
                          placeholder="Offre Romantique"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hotelDiscount">Réduction (%) *</Label>
                        <Input
                          id="hotelDiscount"
                          type="number"
                          min={1}
                          max={50}
                          value={hotelDiscountPercent}
                          onChange={(e) => setHotelDiscountPercent(Number(e.target.value))}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="promoDesc">Description *</Label>
                      <Input
                        id="promoDesc"
                        value={promoDescription}
                        onChange={(e) => setPromoDescription(e.target.value)}
                        placeholder="Week-end avec champagne offert"
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="hotelValidFrom">Début *</Label>
                        <Input
                          id="hotelValidFrom"
                          type="date"
                          value={hotelValidFrom}
                          onChange={(e) => setHotelValidFrom(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hotelValidUntil">Fin *</Label>
                        <Input
                          id="hotelValidUntil"
                          type="date"
                          value={hotelValidUntil}
                          onChange={(e) => setHotelValidUntil(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hotelActive"
                        checked={hotelIsActive}
                        onCheckedChange={setHotelIsActive}
                      />
                      <Label htmlFor="hotelActive">Promotion active</Label>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsHotelDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button type="submit">
                        {editingHotelPromo ? 'Enregistrer' : 'Créer'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hôtel</TableHead>
                    <TableHead>Offre</TableHead>
                    <TableHead>Réduction</TableHead>
                    <TableHead>Validité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hotelPromos.map((promo) => (
                    <TableRow key={promo.id}>
                      <TableCell>
                        <p className="font-medium">{promo.hotelName}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{promo.title}</p>
                        <p className="text-xs text-muted-foreground">{promo.description}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-accent text-accent-foreground font-mono">
                          -{promo.discountPercent}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {formatDate(promo.validFrom)} - {formatDate(promo.validUntil)}
                        </div>
                        {isExpired(promo.validUntil) && (
                          <Badge variant="outline" className="text-red-600 border-red-300 mt-1">
                            Expiré
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={promo.isActive}
                          onCheckedChange={() => handleToggleHotelActive(promo)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditHotelDialog(promo)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer cette promotion ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Cette action est irréversible.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteHotelPromo(promo.id)}>
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {hotelPromos.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Aucune promotion hôtel créée
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Codes Tab */}
        <TabsContent value="codes">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Codes Promotionnels</CardTitle>
                <CardDescription>
                  Ces codes peuvent être saisis par les clients lors de la réservation
                </CardDescription>
              </div>
              <Dialog open={isCodeDialogOpen} onOpenChange={setIsCodeDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateCodeDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau code
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {editingPromo ? 'Modifier le code' : 'Nouveau code promo'}
                    </DialogTitle>
                    <DialogDescription>
                      Créez un code que les clients pourront utiliser
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCodeSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="code">Code *</Label>
                        <Input
                          id="code"
                          value={code}
                          onChange={(e) => setCode(e.target.value.toUpperCase())}
                          placeholder="ETE2025"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="discount">Réduction (%) *</Label>
                        <Input
                          id="discount"
                          type="number"
                          min={1}
                          max={100}
                          value={discountPercent}
                          onChange={(e) => setDiscountPercent(Number(e.target.value))}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Input
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Offre spéciale été"
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="validFrom">Début *</Label>
                        <Input
                          id="validFrom"
                          type="date"
                          value={validFrom}
                          onChange={(e) => setValidFrom(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="validUntil">Fin *</Label>
                        <Input
                          id="validUntil"
                          type="date"
                          value={validUntil}
                          onChange={(e) => setValidUntil(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="usageLimit">Limite d&apos;utilisations *</Label>
                      <Input
                        id="usageLimit"
                        type="number"
                        min={1}
                        value={usageLimit}
                        onChange={(e) => setUsageLimit(Number(e.target.value))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Hôtels assignés
                      </Label>
                      <p className="text-xs text-muted-foreground mb-2">
                        Sélectionnez les hôtels où ce code sera valide. Si aucun n&apos;est sélectionné, le code sera valide pour tous les hôtels.
                      </p>
                      <ScrollArea className="h-[150px] rounded-md border p-3">
                        <div className="space-y-2">
                          {hotels.filter(h => h.isActive).map((hotel) => (
                            <div key={hotel.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={`hotel-${hotel.id}`}
                                checked={selectedHotelIds.includes(hotel.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedHotelIds(prev => [...prev, hotel.id])
                                  } else {
                                    setSelectedHotelIds(prev => prev.filter(id => id !== hotel.id))
                                  }
                                }}
                              />
                              <Label htmlFor={`hotel-${hotel.id}`} className="text-sm font-normal cursor-pointer">
                                {hotel.name} - {hotel.city}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                      {selectedHotelIds.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {selectedHotelIds.length} hôtel(s) sélectionné(s)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="active"
                        checked={isActive}
                        onCheckedChange={setIsActive}
                      />
                      <Label htmlFor="active">Code actif</Label>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsCodeDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button type="submit">
                        {editingPromo ? 'Enregistrer' : 'Créer'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Hôtels</TableHead>
                    <TableHead>Réduction</TableHead>
                    <TableHead>Validité</TableHead>
                    <TableHead>Utilisation</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promos.map((promo) => (
                    <TableRow key={promo.id}>
                      <TableCell>
                        <code className="rounded bg-muted px-2 py-1 font-mono text-sm">
                          {promo.code}
                        </code>
                      </TableCell>
                      <TableCell>{promo.description}</TableCell>
                      <TableCell>
                        {promo.hotelIds && promo.hotelIds.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {promo.hotelIds.slice(0, 2).map(hotelId => {
                              const hotel = hotels.find(h => h.id === hotelId)
                              return hotel ? (
                                <Badge key={hotelId} variant="outline" className="text-xs">
                                  {hotel.name}
                                </Badge>
                              ) : null
                            })}
                            {promo.hotelIds.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{promo.hotelIds.length - 2}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <Badge variant="secondary" className="text-xs">
                            Tous
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono">
                          -{promo.discountPercent}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {formatDate(promo.validFrom)} - {formatDate(promo.validUntil)}
                        </div>
                        {isExpired(promo.validUntil) && (
                          <Badge variant="outline" className="text-red-600 border-red-300 mt-1">
                            Expiré
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {promo.usageCount} / {promo.usageLimit}
                        </span>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                          <div 
                            className="bg-primary h-1.5 rounded-full" 
                            style={{ width: `${(promo.usageCount / promo.usageLimit) * 100}%` }}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={promo.isActive}
                          onCheckedChange={() => handleToggleCodeActive(promo)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditCodeDialog(promo)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer ce code ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Cette action est irréversible.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteCode(promo.id)}>
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {promos.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        Aucun code promo créé
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
