export interface Product {
  id: string
  name: string
  tier: 'free' | 'pro' | 'business'
  description: string
  priceInINR: number
  priceInUSD: number
  wordLimit: number
  features: string[]
}

export const PRODUCTS: Product[] = [
  {
    id: 'pro-monthly',
    name: 'Pro',
    tier: 'pro',
    description: 'Unlimited features with 45,000 words per month',
    priceInINR: 44900, // ₹449
    priceInUSD: 999, // $9.99
    wordLimit: 45000,
    features: [
      'All features unlocked',
      'Unlimited requests',
      'No ads',
      'API access (500k words)',
      'Email support',
    ],
  },
  {
    id: 'business-monthly',
    name: 'Business',
    tier: 'business',
    description: 'Team collaboration with 450,000 words per month',
    priceInINR: 109900, // ₹1099
    priceInUSD: 2500, // $25.00
    wordLimit: 450000,
    features: [
      'Team collaboration (5 members)',
      'Advanced plagiarism detection',
      'Batch processing',
      'API access (5M words)',
      'Priority 24hr support',
      'Usage analytics',
    ],
  },
]

/**
 * Get product by ID
 */
export function getProductById(productId: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === productId)
}

/**
 * Get product by tier
 */
export function getProductByTier(
  tier: 'free' | 'pro' | 'business'
): Product | undefined {
  return PRODUCTS.find((p) => p.tier === tier)
}
