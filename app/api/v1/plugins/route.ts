import { NextRequest, NextResponse } from 'next/server';
import { FeatureRegistry } from '@/packages/platform/registry/feature.registry';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;

    // Discover plugins if map is empty
    if (FeatureRegistry.listPlugins().length === 0) {
      await FeatureRegistry.discoverPlugins();
    }

    const plugins = FeatureRegistry.listPlugins(category);

    return NextResponse.json({
      success: true,
      count: plugins.length,
      plugins: plugins.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        version: p.version,
        category: p.category,
        pricingTier: p.pricingTier,
        capabilities: p.capabilities,
        limits: p.limits,
        uiMetadata: p.uiMetadata,
      })),
    });
  } catch (err: any) {
    console.error('[API v1 /plugins] Error:', err);
    return NextResponse.json(
      { error: 'Failed to retrieve plugin registry list.' },
      { status: 500 }
    );
  }
}
