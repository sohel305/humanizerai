import { MetadataRoute } from 'next';
import { FeatureRegistry } from '@/packages/platform/registry/feature.registry';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://humanizerai.vercel.app';
  const now = new Date();

  // Core public marketing & product routes
  const coreRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/tool`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/detector`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.90 },
    { url: `${baseUrl}/humanizer.html`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
  ];

  // Auth public routes
  const authRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: `${baseUrl}/signup`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: `${baseUrl}/auth/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${baseUrl}/auth/sign-up`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 },
  ];

  // Dynamically include registered enterprise plugins if exposed publicly
  let pluginRoutes: MetadataRoute.Sitemap = [];
  try {
    await FeatureRegistry.discoverPlugins();
    const plugins = FeatureRegistry.listPlugins();
    pluginRoutes = plugins.map(p => ({
      url: `${baseUrl}/tool?mode=${encodeURIComponent(p.id)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));
  } catch (e) {
    console.warn('[sitemap] Could not discover plugins dynamically for sitemap generation:', e);
  }

  return [...coreRoutes, ...pluginRoutes, ...authRoutes];
}
