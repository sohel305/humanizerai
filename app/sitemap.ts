import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://humanizerai.vercel.app/humanizer.html', lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: 'https://humanizerai.vercel.app/pricing', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://humanizerai.vercel.app', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  ]
}
