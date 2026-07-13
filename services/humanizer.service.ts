import { AiOrchestrator } from '@/packages/orchestrator/orchestrator';
import { LlmResponseChunk } from '@/packages/core/contracts/provider.interface';

export class HumanizerService {
  private orchestrator = new AiOrchestrator();
  private _docEngine?: any;

  private async getDocEngine(): Promise<any> {
    if (!this._docEngine) {
      const { DocumentEngine } = await import('@/packages/engines/document/document.engine');
      this._docEngine = new DocumentEngine();
    }
    return this._docEngine;
  }

  async *humanizeStream(text: string, mode = 'humanize', tone?: string, userId?: string): AsyncIterable<LlmResponseChunk> {
    const stream = this.orchestrator.executeStream(text, { mode, tone, userId });
    for await (const chunk of stream) {
      yield chunk;
    }
  }

  async humanizeSentence(sentence: string, userId?: string): Promise<string> {
    return await this.orchestrator.execute(sentence, { mode: 'document_humanize', userId });
  }

  async humanizeDocument(
    scoredSentences: Array<{ sentence: string; score: number; label: string }>,
    fullText: string,
    fileType: string,
    userId?: string
  ): Promise<{ fileBase64: string; mimeType: string; fileName: string }> {
    const aiSentences = (scoredSentences || []).filter(
      (s: any) => s.label === 'ai' || s.label === 'mixed'
    );

    let humanizedText = fullText || '';

    for (let i = 0; i < aiSentences.length; i += 5) {
      const batch = aiSentences.slice(i, i + 5);
      const results = await Promise.all(
        batch.map((s: any) => this.humanizeSentence(s.sentence, userId))
      );
      batch.forEach((s: any, idx: number) => {
        if (s.sentence && results[idx]) {
          humanizedText = humanizedText.replace(s.sentence, results[idx]);
        }
      });
    }

    let outputBuffer: Buffer;
    let outputMimeType: string;
    let outputFileName: string;

    const docEngine = await this.getDocEngine();

    if (fileType === 'application/pdf') {
      outputBuffer = await docEngine.buildPdf(humanizedText);
      outputMimeType = 'application/pdf';
      outputFileName = 'humanized_document.pdf';
    } else {
      outputBuffer = await docEngine.buildDocx(humanizedText);
      outputMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      outputFileName = 'humanized_document.docx';
    }

    return {
      fileBase64: outputBuffer.toString('base64'),
      mimeType: outputMimeType,
      fileName: outputFileName,
    };
  }
}
