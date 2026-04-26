import type { Hotel, User, Reservation, Promo, Review, HotelPromo } from './types'

export const mockHotels: Hotel[] = [
  {
    id: '1',
    name: 'Le Royal Palace',
    city: 'Tunis',
    country: 'Tunisie',
    address: '25 Avenue des Champs-Élysées, 75008 Paris',
    description: 'Un palace emblématique au cœur de Paris, offrant une vue imprenable sur la Tour Eiffel et un service d\'exception. Chaque chambre est décorée avec élégance, alliant le charme parisien classique au confort moderne.',
    category: 5,
    rating: 4.8,
    reviewCount: 2847,
    pricePerNight: 450,
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'
    ],
    amenities: ['WiFi', 'Spa', 'Piscine', 'Restaurant', 'Bar', 'Salle de sport', 'Room Service 24h', 'Parking'],
    roomTypes: [
      { id: 'r1', name: 'Chambre Deluxe', description: 'Chambre spacieuse avec vue sur la ville', capacity: 2, pricePerNight: 450, totalRooms: 20, amenities: ['TV', 'Minibar', 'Coffre-fort'] },
      { id: 'r2', name: 'Suite Junior', description: 'Suite élégante avec salon séparé', capacity: 3, pricePerNight: 680, totalRooms: 10, amenities: ['TV', 'Minibar', 'Coffre-fort', 'Balcon'] },
      { id: 'r3', name: 'Suite Présidentielle', description: 'Suite luxueuse avec terrasse panoramique', capacity: 4, pricePerNight: 1200, totalRooms: 3, amenities: ['TV', 'Minibar', 'Coffre-fort', 'Terrasse', 'Jacuzzi'] }
    ],
    isActive: true
  },
  {
    id: '2',
    name: 'Hôtel Méditerranée',
    city: 'Hammamet',
    country: 'Tunisie',
    address: '15 Promenade des Anglais, 06000 Nice',
    description: 'Hôtel de charme sur la célèbre Promenade des Anglais, avec accès direct à la plage et vue mer exceptionnelle. L\'établissement combine l\'art de vivre méditerranéen avec des prestations haut de gamme.',
    category: 4,
    rating: 4.5,
    reviewCount: 1523,
    pricePerNight: 280,
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
    ],
    amenities: ['WiFi', 'Plage privée', 'Piscine', 'Restaurant', 'Bar', 'Spa'],
    roomTypes: [
      { id: 'r4', name: 'Chambre Vue Mer', description: 'Chambre avec vue panoramique sur la mer', capacity: 2, pricePerNight: 280, totalRooms: 25, amenities: ['TV', 'Minibar', 'Balcon'] },
      { id: 'r5', name: 'Suite Azur', description: 'Suite avec terrasse privée face à la mer', capacity: 3, pricePerNight: 450, totalRooms: 8, amenities: ['TV', 'Minibar', 'Terrasse', 'Bain à remous'] }
    ],
    isActive: true
  },
  {
    id: '3',
    name: 'Auberge du Lac',
    city: 'Tozeur',
    country: 'Tunisie',
    address: '8 Rue du Lac, 74000 Annecy',
    description: 'Charmante auberge au bord du lac d\'Annecy, idéale pour les amoureux de la nature. Profitez d\'un cadre paisible avec vue sur les montagnes et le lac cristallin.',
    category: 3,
    rating: 4.3,
    reviewCount: 892,
    pricePerNight: 120,
    images: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800'
    ],
    amenities: ['WiFi', 'Restaurant', 'Jardin', 'Parking gratuit', 'Location vélos'],
    roomTypes: [
      { id: 'r6', name: 'Chambre Confort', description: 'Chambre chaleureuse avec vue sur le jardin', capacity: 2, pricePerNight: 120, totalRooms: 15, amenities: ['TV', 'Sèche-cheveux'] },
      { id: 'r7', name: 'Chambre Vue Lac', description: 'Chambre avec vue imprenable sur le lac', capacity: 2, pricePerNight: 180, totalRooms: 8, amenities: ['TV', 'Minibar', 'Balcon'] }
    ],
    isActive: true
  },
  {
    id: '4',
    name: 'Grand Hôtel de Lyon',
    city: 'Sousse',
    country: 'Tunisie',
    address: '45 Place Bellecour, 69002 Lyon',
    description: 'Établissement de prestige au cœur de Lyon, à deux pas des bouchons lyonnais et des traboules. Un mélange parfait de tradition et modernité dans la capitale de la gastronomie.',
    category: 4,
    rating: 4.6,
    reviewCount: 1876,
    pricePerNight: 220,
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'
    ],
    amenities: ['WiFi', 'Restaurant gastronomique', 'Bar', 'Salle de sport', 'Spa', 'Conciergerie'],
    roomTypes: [
      { id: 'r8', name: 'Chambre Classique', description: 'Chambre élégante avec décoration traditionnelle', capacity: 2, pricePerNight: 220, totalRooms: 30, amenities: ['TV', 'Minibar', 'Coffre-fort'] },
      { id: 'r9', name: 'Suite Gastronomique', description: 'Suite avec petit-déjeuner gourmet inclus', capacity: 2, pricePerNight: 380, totalRooms: 5, amenities: ['TV', 'Minibar', 'Coffre-fort', 'Salon'] }
    ],
    isActive: true
  },
  {
    id: '5',
    name: 'Résidence Les Alpes',
    city: 'Djerba',
    country: 'Tunisie',
    address: '12 Avenue du Mont-Blanc, 74400 Chamonix',
    description: 'Résidence de montagne face au Mont-Blanc, parfaite pour les skieurs et randonneurs. Ambiance chalet avec tout le confort moderne.',
    category: 3,
    rating: 4.4,
    reviewCount: 654,
    pricePerNight: 150,
    images: [
      'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=800',
      'https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'
    ],
    amenities: ['WiFi', 'Ski room', 'Sauna', 'Restaurant', 'Navette ski', 'Parking'],
    roomTypes: [
      { id: 'r10', name: 'Chambre Montagne', description: 'Chambre cosy avec vue sur les pistes', capacity: 2, pricePerNight: 150, totalRooms: 20, amenities: ['TV', 'Sèche-chaussures'] },
      { id: 'r11', name: 'Appartement Famille', description: 'Appartement avec cuisine équipée', capacity: 6, pricePerNight: 320, totalRooms: 6, amenities: ['TV', 'Cuisine', 'Terrasse'] }
    ],
    isActive: true
  },
  {
    id: '6',
    name: 'Le Petit Marseillais',
    city: 'Monastir',
    country: 'Tunisie',
    address: '3 Quai du Port, 13002 Marseille',
    description: 'Hôtel boutique au Vieux-Port de Marseille avec une terrasse offrant une vue spectaculaire sur Notre-Dame de la Garde. Découvrez l\'âme provençale dans un cadre authentique.',
    category: 3,
    rating: 4.2,
    reviewCount: 1124,
    pricePerNight: 140,
    images: [
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
      'https://images.unsplash.com/photo-1587213811864-46e59f6873b1?w=800'
    ],
    amenities: ['WiFi', 'Restaurant', 'Bar rooftop', 'Terrasse', 'Petit-déjeuner inclus'],
    roomTypes: [
      { id: 'r12', name: 'Chambre Port', description: 'Chambre avec vue sur le Vieux-Port', capacity: 2, pricePerNight: 140, totalRooms: 18, amenities: ['TV', 'Climatisation'] },
      { id: 'r13', name: 'Suite Provençale', description: 'Suite décorée dans le style provençal', capacity: 3, pricePerNight: 230, totalRooms: 4, amenities: ['TV', 'Minibar', 'Terrasse privée'] }
    ],
    isActive: true
  }
]

export const mockUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@voyagepro.fr',
    name: 'Admin VoyagePro',
    role: 'admin',
    isValidated: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'client-1',
    email: 'jean.dupont@email.fr',
    name: 'Jean Dupont',
    role: 'client',
    isValidated: true,
    createdAt: '2024-06-15T10:30:00Z',
    phone: '06 12 34 56 78'
  },
  {
    id: 'client-2',
    email: 'marie.martin@email.fr',
    name: 'Marie Martin',
    role: 'client',
    isValidated: false,
    createdAt: '2024-11-20T14:45:00Z',
    phone: '06 98 76 54 32'
  }
]

export const mockReservations: Reservation[] = [
  {
    id: 'res-1',
    hotelId: '1',
    hotelName: 'Le Royal Palace',
    userId: 'client-1',
    userName: 'Jean Dupont',
    roomTypeId: 'r1',
    roomTypeName: 'Chambre Deluxe',
    checkIn: '2025-04-10',
    checkOut: '2025-04-15',
    guests: 2,
    totalPrice: 2250,
    status: 'confirmed',
    createdAt: '2024-12-01T09:00:00Z'
  },
  {
    id: 'res-2',
    hotelId: '2',
    hotelName: 'Hôtel Méditerranée',
    userId: 'client-1',
    userName: 'Jean Dupont',
    roomTypeId: 'r4',
    roomTypeName: 'Chambre Vue Mer',
    checkIn: '2025-07-20',
    checkOut: '2025-07-27',
    guests: 2,
    totalPrice: 1764,
    status: 'pending',
    createdAt: '2024-12-10T15:30:00Z',
    promoCode: 'ETE2025',
    discount: 10
  }
]

export const mockPromos: Promo[] = [
  {
    id: 'promo-1',
    code: 'BIENVENUE',
    description: 'Offre de bienvenue pour les nouveaux clients',
    discountPercent: 15,
    validFrom: '2025-01-01',
    validUntil: '2025-12-31',
    isActive: true,
    usageLimit: 1000,
    usageCount: 234,
    hotelIds: [] // Valide pour tous les hôtels
  },
  {
    id: 'promo-2',
    code: 'ETE2025',
    description: 'Promotion spéciale été',
    discountPercent: 10,
    validFrom: '2025-06-01',
    validUntil: '2025-08-31',
    isActive: true,
    usageLimit: 500,
    usageCount: 89,
    hotelIds: ['2', '6'] // Nice et Marseille
  },
  {
    id: 'promo-3',
    code: 'NOEL25',
    description: 'Offre de Noël -25%',
    discountPercent: 25,
    validFrom: '2024-12-15',
    validUntil: '2025-01-05',
    isActive: false,
    usageLimit: 200,
    usageCount: 200,
    hotelIds: ['1', '4'] // Paris et Lyon
  }
]

export const mockReviews: Review[] = [
  {
    id: 'rev-1',
    hotelId: '1',
    userId: 'client-1',
    userName: 'Jean Dupont',
    rating: 5,
    comment: 'Séjour exceptionnel ! Le service était impeccable et la vue sur la Tour Eiffel à couper le souffle. Je recommande vivement cet établissement.',
    createdAt: '2024-11-15T10:30:00Z',
    isApproved: true
  },
  {
    id: 'rev-2',
    hotelId: '1',
    userId: 'client-2',
    userName: 'Marie Martin',
    rating: 4,
    comment: 'Très bel hôtel, chambre spacieuse et propre. Le petit-déjeuner était délicieux. Seul bémol : le prix du parking.',
    createdAt: '2024-10-20T14:45:00Z',
    isApproved: true
  },
  {
    id: 'rev-3',
    hotelId: '2',
    userId: 'client-1',
    userName: 'Jean Dupont',
    rating: 5,
    comment: 'L\'emplacement est parfait, directement sur la Promenade des Anglais. La plage privée est un vrai plus !',
    createdAt: '2024-09-05T09:00:00Z',
    isApproved: true
  },
  {
    id: 'rev-4',
    hotelId: '3',
    userId: 'client-2',
    userName: 'Marie Martin',
    rating: 4,
    comment: 'Cadre magnifique au bord du lac. Ambiance calme et reposante. Idéal pour se ressourcer.',
    createdAt: '2024-08-12T16:20:00Z',
    isApproved: true
  },
  {
    id: 'rev-5',
    hotelId: '4',
    userId: 'client-1',
    userName: 'Jean Dupont',
    rating: 5,
    comment: 'Restaurant gastronomique incroyable ! Une vraie découverte de la cuisine lyonnaise. Personnel aux petits soins.',
    createdAt: '2024-07-22T11:15:00Z',
    isApproved: true
  },
  {
    id: 'rev-6',
    hotelId: '1',
    userId: 'client-3',
    userName: 'Sophie Bernard',
    rating: 3,
    comment: 'Hôtel correct mais un peu surévalué à mon goût. Le spa était bondé pendant notre séjour.',
    createdAt: '2024-11-28T08:45:00Z',
    isApproved: false
  }
]

export const mockHotelPromos: HotelPromo[] = [
  {
    id: 'hp-1',
    hotelId: '1',
    hotelName: 'Le Royal Palace',
    title: 'Offre Romantique',
    description: 'Week-end en amoureux avec champagne offert',
    discountPercent: 20,
    validFrom: '2025-02-01',
    validUntil: '2025-02-28',
    isActive: true
  },
  {
    id: 'hp-2',
    hotelId: '2',
    hotelName: 'Hôtel Méditerranée',
    title: 'Early Summer',
    description: 'Réservez tôt pour l\'été et économisez',
    discountPercent: 25,
    validFrom: '2025-03-01',
    validUntil: '2025-05-31',
    isActive: true
  },
  {
    id: 'hp-3',
    hotelId: '3',
    hotelName: 'Auberge du Lac',
    title: 'Escapade Nature',
    description: 'Séjour détente avec accès spa inclus',
    discountPercent: 15,
    validFrom: '2025-01-15',
    validUntil: '2025-04-30',
    isActive: true
  },
  {
    id: 'hp-4',
    hotelId: '5',
    hotelName: 'Résidence Les Alpes',
    title: 'Ski Pass Offert',
    description: 'Forfait ski inclus pour tout séjour de 5 nuits',
    discountPercent: 30,
    validFrom: '2025-01-01',
    validUntil: '2025-03-31',
    isActive: true
  },
  {
    id: 'hp-5',
    hotelId: '4',
    hotelName: 'Grand Hôtel de Lyon',
    title: 'Gastronomie',
    description: 'Dîner au restaurant étoilé inclus',
    discountPercent: 10,
    validFrom: '2025-01-01',
    validUntil: '2025-06-30',
    isActive: true
  }
]

export const cities = ['Tunis', 'Sousse', 'Hammamet', 'Monastir', 'Nabeul', 'Djerba', 'Tozeur', 'Sfax']

export const allAmenities = [
  'WiFi', 'Spa', 'Piscine', 'Restaurant', 'Bar', 'Salle de sport', 
  'Room Service 24h', 'Parking', 'Plage privée', 'Sauna', 'Jardin',
  'Location vélos', 'Navette ski', 'Conciergerie', 'Petit-déjeuner inclus'
]
