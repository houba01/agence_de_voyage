'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { Plane, User, LogOut, Calendar, Settings, LayoutDashboard, Search, Sun, Moon, Mail, Lock, UserPlus, Loader2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { cities } from '@/lib/data'

export function Header() {
  const { user, logout, login, register } = useAuth()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCity, setSearchCity] = useState('')
  const [isDark, setIsDark] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [registerModalOpen, setRegisterModalOpen] = useState(false)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' })
  const [isLoginLoading, setIsLoginLoading] = useState(false)
  const [isRegisterLoading, setIsRegisterLoading] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const theme = savedTheme || (prefersDark ? 'dark' : 'light')
    setIsDark(theme === 'dark')
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [])

  // Ouvrir automatiquement la modale de connexion si le paramètre login=true est présent
  useEffect(() => {
    if (searchParams.get('login') === 'true' && !user) {
      setLoginModalOpen(true)
    }
  }, [searchParams, user])

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark'
    setIsDark(!isDark)
    document.documentElement.classList.toggle('dark', !isDark)
    localStorage.setItem('theme', newTheme)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoginLoading(true)

    const result = await login(loginData.email, loginData.password)

    if (result.success) {
      toast({
        title: 'Connexion réussie',
        description: 'Bienvenue sur Ori Voyage !',
      })
      setLoginModalOpen(false)
      setLoginData({ email: '', password: '' })
    } else {
      toast({
        title: 'Erreur de connexion',
        description: result.error,
        variant: 'destructive',
      })
    }

    setIsLoginLoading(false)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    if (registerData.password !== registerData.confirmPassword) {
      toast({
        title: 'Erreur',
        description: 'Les mots de passe ne correspondent pas',
        variant: 'destructive',
      })
      return
    }

    if (registerData.password.length < 6) {
      toast({
        title: 'Erreur',
        description: 'Le mot de passe doit contenir au moins 6 caractères',
        variant: 'destructive',
      })
      return
    }

    setIsRegisterLoading(true)

    const result = await register(registerData.name, registerData.email, registerData.password, registerData.phone || undefined)

    if (result.success) {
      toast({
        title: 'Inscription réussie',
        description: 'Votre compte a été créé. Un administrateur doit valider votre compte.',
      })
      setRegisterModalOpen(false)
      setRegisterData({ name: '', email: '', password: '', confirmPassword: '', phone: '' })
    } else {
      toast({
        title: 'Erreur d\'inscription',
        description: result.error,
        variant: 'destructive',
      })
    }

    setIsRegisterLoading(false)
  }

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    if (searchCity) params.set('city', searchCity)
    window.location.href = `/hotels?${params.toString()}`
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt="Ori Voyage"
            width={80}
            height={80}
            className="h-16 w-16 md:h-20 md:w-20"
          />
        </Link>

        {/* Search Bar */}
        <div className="hidden md:flex items-center gap-2 flex-1 max-w-md mx-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Rechercher un hôtel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10 h-9"
            />
          </div>
          <Select value={searchCity} onValueChange={setSearchCity}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Ville" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleSearch} size="sm">
            <Search className="h-4 w-4" />
          </Button>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          {!user && (
            <>
              <Dialog open={loginModalOpen} onOpenChange={setLoginModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                    Connexion
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[400px] p-0 gap-0">
                  <div className="p-6">
                    <DialogHeader className="text-center space-y-3">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        <Image
                          src="/logo.png"
                          alt="Ori Voyage"
                          width={48}
                          height={48}
                          className="rounded-lg"
                        />
                        <div>
                          <h2 className="text-2xl font-bold text-primary">Ori Voyage</h2>
                        </div>
                      </div>
                      <DialogTitle className="text-xl font-semibold">Se connecter</DialogTitle>
                      <DialogDescription className="text-sm text-muted-foreground">
                        Connectez-vous à votre compte Ori Voyage
                      </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleLogin} className="space-y-4 mt-6">
                      <div className="space-y-2">
                        <Label htmlFor="login-email" className="text-sm font-medium">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="login-email"
                            type="email"
                            placeholder="votre@email.fr"
                            value={loginData.email}
                            onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="login-password" className="text-sm font-medium">Mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="login-password"
                            type="password"
                            placeholder="••••••••"
                            value={loginData.password}
                            onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3 text-xs">
                        <p className="font-medium mb-1">Comptes de test :</p>
                        <p className="text-muted-foreground">Admin : admin@voyagepro.fr</p>
                        <p className="text-muted-foreground">Client : jean.dupont@email.fr</p>
                        <p className="text-muted-foreground/80">(n'importe quel mot de passe)</p>
                      </div>

                      <Button type="submit" className="w-full h-11" disabled={isLoginLoading}>
                        {isLoginLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Se connecter
                      </Button>
                    </form>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={registerModalOpen} onOpenChange={setRegisterModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="default" size="sm" className="text-sm font-medium">
                    Inscription
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[400px] p-0 gap-0">
                  <div className="p-6">
                    <DialogHeader className="text-center space-y-3">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        <Image
                          src="/logo.png"
                          alt="Ori Voyage"
                          width={48}
                          height={48}
                          className="rounded-lg"
                        />
                        <div>
                          <h2 className="text-2xl font-bold text-primary">Ori Voyage</h2>
                        </div>
                      </div>
                      <DialogTitle className="text-xl font-semibold">Créer un compte</DialogTitle>
                      <DialogDescription className="text-sm text-muted-foreground">
                        Inscrivez-vous pour profiter de nos services
                      </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRegister} className="space-y-4 mt-6">
                      <div className="space-y-2">
                        <Label htmlFor="register-name" className="text-sm font-medium">Nom complet</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="register-name"
                            type="text"
                            placeholder="Jean Dupont"
                            value={registerData.name}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-email" className="text-sm font-medium">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="register-email"
                            type="email"
                            placeholder="votre@email.fr"
                            value={registerData.email}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-phone" className="text-sm font-medium">Téléphone (optionnel)</Label>
                        <Input
                          id="register-phone"
                          type="tel"
                          placeholder="06 12 34 56 78"
                          value={registerData.phone}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-password" className="text-sm font-medium">Mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="register-password"
                            type="password"
                            placeholder="••••••••"
                            value={registerData.password}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-confirm" className="text-sm font-medium">Confirmer mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="register-confirm"
                            type="password"
                            placeholder="••••••••"
                            value={registerData.confirmPassword}
                            onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground text-center">
                        En vous inscrivant, vous acceptez nos conditions d'utilisation.
                      </p>

                      <Button type="submit" className="w-full h-11" disabled={isRegisterLoading}>
                        {isRegisterLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        S'inscrire
                      </Button>
                    </form>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
          {user?.role === 'admin' && (
            <Link href="/admin" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Administration
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {/* Dark Mode Toggle */}
          <Button variant="ghost" size="sm" onClick={toggleTheme}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  {!user.isValidated && user.role === 'client' && (
                    <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                      En attente de validation
                    </span>
                  )}
                </div>
                <DropdownMenuSeparator />
                {user.role === 'client' && (
                  <DropdownMenuItem asChild>
                    <Link href="/mes-reservations" className="flex items-center gap-2 cursor-pointer">
                      <Calendar className="h-4 w-4" />
                      Mes réservations
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/profil" className="flex items-center gap-2 cursor-pointer">
                    <Settings className="h-4 w-4" />
                    Profil
                  </Link>
                </DropdownMenuItem>
                {user.role === 'admin' && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout()
                    toast({
                      title: 'Déconnexion',
                      description: 'À bientôt !',
                    })
                  }}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}