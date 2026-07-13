import { UsageTelemetry } from './types';
import { createClient } from '@supabase/supabase-js';

export class AnalyticsEngine {
  private supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
  );

  async log(telemetry: UsageTelemetry): Promise<void> {
    console.log(`[TELEMETRY] ${telemetry.workflowId} | Model: ${telemetry.model} | Latency: ${telemetry.latencyMs}ms | Cost: $${telemetry.costEstimate.toFixed(6)} | Eval Score: ${telemetry.evaluationScore}`);

    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      this.supabaseAdmin
        .from('humanizations')
        .insert({
          mode: telemetry.workflowId.replace('_flow', ''),
          word_count: Math.round(telemetry.tokensUsed / 1.35),
        })
        .then(({ error }) => {
          if (error) {
            console.warn('AnalyticsEngine DB log warning:', error.message);
          }
        })
        .catch(err => {
          console.warn('AnalyticsEngine DB log crashed:', err);
        });
    }
  }
}
