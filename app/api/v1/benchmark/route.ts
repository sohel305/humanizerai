import { NextRequest, NextResponse } from 'next/server';
import { ModelBenchmarkEngine } from '@/packages/platform/benchmark/benchmark.engine';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workflowId = searchParams.get('workflowId') || undefined;

    const history = ModelBenchmarkEngine.getHistory(workflowId);
    const bestModel = workflowId ? ModelBenchmarkEngine.getBestModelForWorkflow(workflowId) : undefined;

    return NextResponse.json({
      success: true,
      count: history.length,
      bestModel,
      benchmarks: history,
    });
  } catch (err: any) {
    console.error('[API v1 /benchmark GET] Error:', err);
    return NextResponse.json({ error: 'Failed to retrieve benchmark history' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { workflowId = 'humanize', testText, systemPrompt, userPromptTemplate = '<text_to_transform>{{text}}</text_to_transform>' } = body;

    if (!testText || !systemPrompt) {
      return NextResponse.json({ error: 'Missing required parameters: testText and systemPrompt' }, { status: 400 });
    }

    const results = await ModelBenchmarkEngine.runBenchmark(
      workflowId,
      testText,
      systemPrompt,
      userPromptTemplate
    );

    const bestModel = ModelBenchmarkEngine.getBestModelForWorkflow(workflowId);

    return NextResponse.json({
      success: true,
      workflowId,
      bestModel,
      results,
    });
  } catch (err: any) {
    console.error('[API v1 /benchmark POST] Error:', err);
    return NextResponse.json({ error: err.message || 'Benchmark run failed' }, { status: 500 });
  }
}
