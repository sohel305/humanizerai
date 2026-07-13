import { NextResponse } from 'next/server';
import { AiResearchDashboardHub } from '@/packages/intelligence/dashboard/dashboard.service';

export async function GET() {
  try {
    const summary = await AiResearchDashboardHub.getSummary();
    return NextResponse.json({
      success: true,
      data: summary,
    });
  } catch (err: any) {
    console.error('[API v1 /research/dashboard] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to aggregate research dashboard telemetry' },
      { status: 500 }
    );
  }
}
