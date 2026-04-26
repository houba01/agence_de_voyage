'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Plane, Mail, Lock, Loader2 } from 'lucide-react'

export default function ConnexionPage() {
  const router = useRouter()
  const { login } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const result = await login(email, password)

    if (result.success) {
      toast({
        title: 'Connexion réussie',
        description: 'Bienvenue sur Ori Voyage !',
      })
      router.push('/')
    } else {
      toast({
        title: 'Erreur de connexion',
        description: result.error,
        variant: 'destructive',
      })
    }

    setIsLoading(false)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      {/* Background Image with Overlay */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=2070&auto=format&fit=crop')`,
          }}
        />
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      </div>

      {/* Form Card */}
      <Card className="relative z-10 w-full max-w-md bg-white/90 backdrop-blur-md rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <CardHeader className="text-center space-y-1">
          <Link href="/" className="flex items-center justify-center gap-2 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Plane className="h-6 w-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">Ori Voyage</span>
          </Link>
          <CardTitle className="text-2xl font-bold text-gray-900">Connexion</CardTitle>
          <CardDescription>
            Connectez-vous à votre compte Ori Voyage
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.fr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white/80 border-gray-200 focus:border-primary focus:ring-primary"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-white/80 border-gray-200 focus:border-primary focus:ring-primary"
                  required
                />
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-3 text-xs border border-gray-100">
              <p className="font-medium text-gray-900 mb-1">Comptes de test :</p>
              <p className="text-gray-600">Admin : admin@voyagepro.fr</p>
              <p className="text-gray-600">Client : jean.dupont@email.fr</p>
              <p className="text-gray-400 mt-1">(n&apos;importe quel mot de passe)</p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Se connecter
            </Button>
            <p className="text-sm text-center text-gray-600">
              Pas de compte ?{' '}
              <Link href="/inscription" className="text-primary font-medium hover:underline">
                Inscription
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
