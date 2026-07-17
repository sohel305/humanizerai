if (typeof globalThis.DOMMatrix === 'undefined') {
  (globalThis as any).DOMMatrix = class DOMMatrix {};
}
if (typeof globalThis.ImageData === 'undefined') {
  (globalThis as any).ImageData = class ImageData {};
}
if (typeof globalThis.Path2D === 'undefined') {
  (globalThis as any).Path2D = class Path2D {};
}

import { Document, Paragraph, TextRun, Packer } from 'docx';

export class DocumentEngine {
  async parse(buffer: Buffer, fileType: string): Promise<string> {
    let text = '';

    if (fileType === 'application/pdf') {
      const pdfParseModule = await import('pdf-parse');
      const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;
      const parsed = await pdfParse(buffer);
      text = parsed.text;
    } else if (fileType.includes('wordprocessingml') || fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const mammothModule = await import('mammoth');
      const mammoth: any = (mammothModule as any).default || mammothModule;
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      text = buffer.toString('utf-8');
    }

    return text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map(line => line.trim().replace(/[ \t]+/g, ' '))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async buildPdf(text: string): Promise<Buffer> {
    const pdfkitModule = await import('pdfkit');
    const PDFDocument: any = (pdfkitModule as any).default || pdfkitModule;

    return await new Promise<Buffer>((resolve) => {
      const doc = new PDFDocument({ margin: 72 });
      const chunks: Buffer[] = [];
      
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      
      doc.font('Helvetica').fontSize(12);
      const paragraphs = text.split(/\n\s*\n|\n/).filter(Boolean);
      
      paragraphs.forEach((para: string, i: number) => {
        doc.text(para, { align: 'justify' });
        if (i < paragraphs.length - 1) doc.moveDown(0.5);
      });
      
      doc.end();
    });
  }

  async buildDocx(text: string): Promise<Buffer> {
    const paragraphs = text.split(/\n\s*\n|\n/).filter(Boolean);
    
    const doc = new Document({
      sections: [{
        properties: {},
        children: paragraphs.map((paraText: string) =>
          new Paragraph({
            children: [new TextRun({ text: paraText, size: 24 })],
            spacing: { after: 200 },
          })
        ),
      }],
    });

    return await Packer.toBuffer(doc);
  }
}
