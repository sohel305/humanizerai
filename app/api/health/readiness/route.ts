import { NextResponse } from 'next/server';
import { CircuitBreaker } from '@/packages/infrastructure/resilience/circuit.breaker';
import { JobQueuePlatform } from '@/packages/infrastructure/queue/job.queue';

export async function GET() {
  const deepseekBreaker = CircuitBreaker.getConfig('deepseek-ai/DeepSeek-V3');
  const geminiBreaker = CircuitBreaker.getConfig('gemini-2.0-flash');

  const isHealthy = deepseekBreaker.state !== 'OPEN' || geminiBreaker.state !== 'OPEN';
  const dlqLength = JobQueuePlatform.getQueueLength('dead_letter');

  return NextResponse.json(
    {
      status: isHealthy ? 'READY' : 'UNAVAILABLE',
      timestamp: new Date().toISOString(),
      checks: {
        providers: {
          deepseek: deepseekBreaker.state,
          gemini: geminiBreaker.state,
        },
        queues: {
          deadLetterQueueSize: dlqLength,
        },
      },
    },
    { status: isHealthy ? 200 : 503 }
  );
}
