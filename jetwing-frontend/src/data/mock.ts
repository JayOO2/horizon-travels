/**
 * Fake seed data — replace with Admin API later.
 * All IDs are stable strings for demo routing.
 */

export interface Tour {
  _id: string
  title: string
  slug: string
  days: number
  priceFrom: number
  category: string
  summary: string
  description: string
  image: string
  highlights: string[]
  destinations: string[]
  isActive: boolean
}

export interface Destination {
  _id: string
  name: string
  slug: string
  region: string
  summary: string
  description: string
  image: string
  experiences: string[]
  isActive: boolean
}

export type AdPriceUnit = 'per_room' | 'per_day'

export interface Offer {
  _id: string
  title: string
  discountLabel: string
  /** Price in LKR */
  priceFrom: number
  /** per room or per day */
  priceUnit: AdPriceUnit
  summary: string
  /** Full description */
  description: string
  /** Google Maps destination address / place */
  location?: string
  /** Cover / first image (compat) */
  image: string
  /** Up to 8 photos */
  images: string[]
  isActive: boolean
  body?: string
}

export const mockDestinations: Destination[] = [
  {
    _id: 'dest-sigiriya',
    name: 'Sigiriya',
    slug: 'sigiriya',
    region: 'Cultural Triangle',
    summary: 'Ancient rock fortress with frescoes and panoramic views.',
    description:
      'Climb the legendary Lion Rock, explore water gardens, and soak in history at one of Sri Lanka’s most iconic UNESCO sites.',
    image: 'https://images.unsplash.com/photo-1588598198321-9735fd8aba6c?w=1200&q=80',
    experiences: ['History & Culture', 'Hiking', 'Photography'],
    isActive: true,
  },
  {
    _id: 'dest-ella',
    name: 'Ella',
    slug: 'ella',
    region: 'Hill Country',
    summary: 'Tea country viewpoints, Nine Arch Bridge, and cool air.',
    description:
      'Wander through tea estates, hike Little Adam’s Peak, and ride the scenic train into the hills.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    experiences: ['Nature', 'Train rides', 'Hiking'],
    isActive: true,
  },
  {
    _id: 'dest-galle',
    name: 'Galle',
    slug: 'galle',
    region: 'South Coast',
    summary: 'Colonial fort, boutique streets, and ocean breezes.',
    description:
      'Stroll the ramparts of Galle Fort, visit cafés and galleries, and enjoy the southern coastline.',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80',
    experiences: ['Culture', 'Beaches', 'Food'],
    isActive: true,
  },
  {
    _id: 'dest-yala',
    name: 'Yala',
    slug: 'yala',
    region: 'Wildlife',
    summary: 'Safari country — leopards, elephants, and wild landscapes.',
    description:
      'Join a guided safari in Yala National Park for unforgettable wildlife encounters.',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
    experiences: ['Wildlife', 'Safari', 'Photography'],
    isActive: true,
  },
  {
    _id: 'dest-mirissa',
    name: 'Mirissa',
    slug: 'mirissa',
    region: 'South Coast',
    summary: 'Beaches, whale watching, and sunset vibes.',
    description:
      'Relax on golden beaches, try whale watching in season, and enjoy coastal seafood.',
    image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&q=80',
    experiences: ['Beaches', 'Whale watching', 'Relax'],
    isActive: true,
  },
  {
    _id: 'dest-kandy',
    name: 'Kandy',
    slug: 'kandy',
    region: 'Hill Country',
    summary: 'Temple of the Tooth, lake views, and cultural shows.',
    description:
      'Discover the spiritual heart of the island with temples, gardens, and highland charm.',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&q=80',
    experiences: ['Culture', 'Temples', 'City'],
    isActive: true,
  },
]

export const mockTours: Tour[] = [
  {
    _id: 'tour-ceylon-classic',
    title: 'Classic Ceylon Circuit',
    slug: 'classic-ceylon-circuit',
    days: 8,
    priceFrom: 385000,
    category: 'Culture',
    summary: 'Cultural triangle, hill country, and south coast in one journey.',
    description:
      'A balanced island tour covering Sigiriya, Kandy, Ella, and the southern beaches with private transport and handpicked stays.',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    highlights: ['Sigiriya climb', 'Kandy temple', 'Ella train', 'Beach day'],
    destinations: ['sigiriya', 'kandy', 'ella', 'galle'],
    isActive: true,
  },
  {
    _id: 'tour-wild-south',
    title: 'Wild South Safari',
    slug: 'wild-south-safari',
    days: 5,
    priceFrom: 265000,
    category: 'Wildlife',
    summary: 'Yala safaris, coastal stays, and wildlife photography.',
    description:
      'Two game drives in Yala, beach downtime, and expert naturalist guides.',
    image: 'https://images.unsplash.com/photo-1549366021-9f761d450615?w=1200&q=80',
    highlights: ['2× safari', 'Beach lodge', 'Birding'],
    destinations: ['yala', 'mirissa'],
    isActive: true,
  },
  {
    _id: 'tour-honeymoon',
    title: 'Romantic Escape',
    slug: 'romantic-escape',
    days: 7,
    priceFrom: 475000,
    category: 'Romance',
    summary: 'Boutique stays, private dinners, and scenic viewpoints.',
    description:
      'Designed for couples — spa time, sunset viewpoints, and slow travel through the hills and coast.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
    highlights: ['Private dinner', 'Spa', 'Boutique hotels'],
    destinations: ['ella', 'galle', 'mirissa'],
    isActive: true,
  },
  {
    _id: 'tour-adventure',
    title: 'Adventure Spirit',
    slug: 'adventure-spirit',
    days: 6,
    priceFrom: 295000,
    category: 'Adventure',
    summary: 'Hiking, surfing intro, and waterfall trails.',
    description:
      'Active itinerary for travellers who want trails, waves, and highland air.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80',
    highlights: ['Hikes', 'Waterfalls', 'Surf intro'],
    destinations: ['ella', 'mirissa', 'kandy'],
    isActive: true,
  },
]

export const mockOffers: Offer[] = [
  {
    _id: 'offer-early',
    title: 'Early Bird Island Tour',
    discountLabel: 'Save 12%',
    priceFrom: 340000,
    priceUnit: 'per_day',
    summary: 'Book 60 days ahead on Classic Ceylon Circuit.',
    description:
      'Plan early and save on our flagship cultural + beach circuit. Limited seasonal seats. Includes guide and selected hotels.',
    body: 'Plan early and save on our flagship cultural + beach circuit.',
    location: 'Sigiriya Rock Fortress, Sri Lanka',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    ],
    isActive: true,
  },
  {
    _id: 'offer-wellness',
    title: 'Wellness Week',
    discountLabel: 'Special',
    priceFrom: 295000,
    priceUnit: 'per_room',
    summary: 'Ayurveda-inspired stays with yoga sessions.',
    description:
      'Recharge with wellness packages including spa, yoga and nature stays across the island.',
    body: 'Wellness package with spa and yoga.',
    location: 'Bentota, Sri Lanka',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80',
    ],
    isActive: true,
  },
  {
    _id: 'offer-wildlife',
    title: 'Yala Safari Special',
    discountLabel: 'Weekend deal',
    priceFrom: 125000,
    priceUnit: 'per_day',
    summary: 'Guided safari + lodge package for wildlife lovers.',
    description:
      'Two game drives, naturalist guide and lodge stay near the park. Perfect weekend escape.',
    body: 'Safari + lodge weekend package.',
    location: 'Yala National Park, Sri Lanka',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
    ],
    isActive: true,
  },
]

export const mockHotels = [
  {
    _id: 'hotel-blue-bay',
    name: 'Blue Bay Resort',
    description: 'Beachfront resort with pool, spa, and family rooms near Negombo.',
    address: {
      street: 'Beach Road',
      city: 'Negombo',
      state: 'Western',
      country: 'Sri Lanka',
      zipCode: '11500',
      coordinates: { latitude: 7.2, longitude: 79.84 },
    },
    phone: '+94 31 000 0001',
    email: 'bluebay@example.com',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80',
    ],
    amenities: ['Pool', 'Spa', 'WiFi', 'Restaurant', 'Airport transfer'],
    rating: 4.6,
    totalRooms: 48,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'hotel-hill-tea',
    name: 'Hill Tea Lodge',
    description: 'Boutique lodge among tea estates with mountain views.',
    address: {
      street: 'Estate Lane',
      city: 'Ella',
      state: 'Uva',
      country: 'Sri Lanka',
      zipCode: '90090',
      coordinates: { latitude: 6.87, longitude: 81.05 },
    },
    phone: '+94 57 000 0002',
    email: 'hilltea@example.com',
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
    ],
    amenities: ['WiFi', 'Breakfast', 'Garden', 'Hiking desk'],
    rating: 4.8,
    totalRooms: 18,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'hotel-fort-house',
    name: 'Fort Heritage House',
    description: 'Restored colonial house inside the fort walls.',
    address: {
      street: 'Church Street',
      city: 'Galle',
      state: 'Southern',
      country: 'Sri Lanka',
      zipCode: '80000',
      coordinates: { latitude: 6.03, longitude: 80.22 },
    },
    phone: '+94 91 000 0003',
    email: 'forthouse@example.com',
    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ],
    amenities: ['WiFi', 'Courtyard', 'Restaurant', 'Concierge'],
    rating: 4.7,
    totalRooms: 12,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'hotel-safari-camp',
    name: 'Safari Edge Camp',
    description: 'Comfort camping near the park gates — ideal for early drives.',
    address: {
      street: 'Park Approach',
      city: 'Yala',
      state: 'Southern',
      country: 'Sri Lanka',
      zipCode: '82600',
      coordinates: { latitude: 6.37, longitude: 81.52 },
    },
    phone: '+94 47 000 0004',
    email: 'safari@example.com',
    images: [
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80',
    ],
    amenities: ['Safari desk', 'Restaurant', 'WiFi', 'Open-air lounge'],
    rating: 4.5,
    totalRooms: 20,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export const mockRooms = [
  {
    _id: 'room-bb-deluxe',
    hotel: 'hotel-blue-bay',
    roomNumber: 'D-101',
    type: 'deluxe' as const,
    description: 'Ocean-view deluxe with king bed and balcony.',
    price: 45000,
    maxOccupancy: 3,
    bedType: 'King',
    size: 32,
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80',
    ],
    amenities: ['AC', 'Balcony', 'Mini bar', 'Safe'],
    isAvailable: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'room-ht-suite',
    hotel: 'hotel-hill-tea',
    roomNumber: 'S-02',
    type: 'suite' as const,
    description: 'Tea-estate suite with panoramic valley views.',
    price: 55000,
    maxOccupancy: 2,
    bedType: 'King',
    size: 40,
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=80',
    ],
    amenities: ['Fireplace', 'Bathtub', 'WiFi', 'Breakfast'],
    isAvailable: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'room-fh-double',
    hotel: 'hotel-fort-house',
    roomNumber: 'H-05',
    type: 'double' as const,
    description: 'Heritage double room overlooking the courtyard.',
    price: 38000,
    maxOccupancy: 2,
    bedType: 'Queen',
    size: 28,
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80',
    ],
    amenities: ['AC', 'WiFi', 'Heritage décor'],
    isAvailable: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'room-sc-tent',
    hotel: 'hotel-safari-camp',
    roomNumber: 'T-08',
    type: 'double' as const,
    description: 'Luxury tented room with en-suite bathroom.',
    price: 28000,
    maxOccupancy: 2,
    bedType: 'Twin/King',
    size: 24,
    images: [
      'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=1200&q=80',
    ],
    amenities: ['Fan', 'En-suite', 'Safari kit'],
    isAvailable: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]
