import Link from 'next/link'
import { Plane } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Plane className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">Ori Voyage</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Votre partenaire de confiance pour des voyages inoubliables. 
              Découvrez notre sélection d&apos;hôtels de qualité.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground">Navigation</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="text-muted-foreground hover:text-foreground">
                  Tous les hôtels
                </Link>
              </li>
              <li>
                <Link href="/hotels?category=5" className="text-muted-foreground hover:text-foreground">
                  Hôtels 5 étoiles
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground">Assistance</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Centre d&apos;aide
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Conditions générales
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Politique de confidentialité
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground">Contact</h3>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>contact@voyagepro.fr</li>
              <li>01 23 45 67 89</li>
              <li>123 Avenue du Voyage<br />1000 Tunis, Tunisie</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Ori Voyage. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  )
}
