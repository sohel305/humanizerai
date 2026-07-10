import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://humanizerai.vercel.app'
  const now = new Date()

  return [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/humanizer.html`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/detector`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/auth/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/auth/sign-up`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ]
}
