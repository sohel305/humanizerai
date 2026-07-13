import { NextRequest, NextResponse } from 'next/server';
import { PromptManager } from '@/packages/platform/prompts/prompt.manager';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const promptId = searchParams.get('id');
    const version = searchParams.get('version');

    if (promptId && version) {
      const spec = PromptManager.getVersion(promptId, version);
      return NextResponse.json({ success: true, prompt: spec });
    } else if (promptId) {
      const history = PromptManager.getHistory(promptId);
      if (!history) {
        return NextResponse.json({ error: `Prompt '${promptId}' not found.` }, { status: 404 });
      }
      return NextResponse.json({ success: true, history });
    }

    const all = PromptManager.listPrompts();
    return NextResponse.json({ success: true, count: all.length, prompts: all });
  } catch (err: any) {
    console.error('[API v1 /prompts] Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to query prompt registry' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, promptId, version } = body;

    if (action === 'rollback') {
      if (!promptId || !version) {
        return NextResponse.json({ error: 'Missing promptId and target version for rollback' }, { status: 400 });
      }
      const rolledBack = PromptManager.rollbackPrompt(promptId, version);
      return NextResponse.json({ success: true, activePrompt: rolledBack });
    }

    return NextResponse.json({ error: 'Unsupported prompt action' }, { status: 400 });
  } catch (err: any) {
    console.error('[API v1 /prompts POST] Error:', err);
    return NextResponse.json({ error: err.message || 'Prompt action failed' }, { status: 500 });
  }
}
