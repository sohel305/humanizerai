import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_API_KEY || 'placeholder',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
);

async function humanizeSentence(sentence: string): Promise<string> {
  try {
    if (!process.env.NVIDIA_API_KEY) {
      // Local natural fallback if NVIDIA key not set in env yet
      return sentence
        .replace(/\bfurthermore\b/gi, 'also')
        .replace(/\bmoreover\b/gi, 'plus')
        .replace(/\bconsequently\b/gi, 'so')
        .replace(/\btherefore\b/gi, 'so')
        .replace(/\bnotably\b/gi, 'notably,');
    }

    const response = await client.chat.completions.create({
      model: 'deepseek-ai/deepseek-v3.1-terminus',
      messages: [
        {
          role: 'system',
          content: 'You are a text transformation engine. Rewrite the text inside <text_to_transform> tags to sound authentic, natural and human-written adhering to Wikipedia Signs of AI writing rules (eliminate buzzwords like delve, tapestry, testament, crucial, robust, seamless; remove stiff transitions like furthermore/moreover; remove -ing participle sentence endings; use natural contractions). Preserve meaning exactly. Output ONLY the rewritten text.',
        },
        {
          role: 'user',
          content: `<text_to_transform>${sentence}</text_to_transform>`,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
      stream: false,
    });
    return response.choices[0]?.message?.content?.trim() || sentence;
  } catch {
    return sentence;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, scoredSentences, fullText, fileType } = await req.json();

    if (process.env.RAZORPAY_KEY_SECRET && razorpayOrderId && razorpaySignature) {
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        return NextResponse.json({ error: 'Invalid payment signature' }, { status: 403 });
      }
    }

    // Update order as paid
    try {
      if (orderId) {
        await supabase
          .from('document_orders')
          .update({
            payment_status: 'paid',
            razorpay_payment_id: razorpayPaymentId || 'paid_mock',
            status: 'processing',
          })
          .eq('id', orderId);
      }
    } catch (dbErr) {
      console.warn('DB update fallback:', dbErr);
    }

    // Humanize only AI-flagged sentences
    const aiSentences = (scoredSentences || []).filter(
      (s: any) => s.label === 'ai' || s.label === 'mixed'
    );

    let humanizedText = fullText || '';

    // Process in batches of 5 to avoid rate limits
    for (let i = 0; i < aiSentences.length; i += 5) {
      const batch = aiSentences.slice(i, i + 5);
      const results = await Promise.all(
        batch.map((s: any) => humanizeSentence(s.sentence))
      );
      batch.forEach((s: any, idx: number) => {
        if (s.sentence && results[idx]) {
          humanizedText = humanizedText.replace(s.sentence, results[idx]);
        }
      });
    }

    // Generate output file
    let outputBuffer: Buffer;
    let outputMimeType: string;
    let outputFileName: string;

    if (fileType === 'application/pdf') {
      const pdfkitModule = await import('pdfkit');
      const PDFDocument: any = (pdfkitModule as any).default || pdfkitModule;
      outputBuffer = await new Promise((resolve) => {
        const doc = new PDFDocument({ margin: 72 });
        const chunks: Buffer[] = [];
        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.font('Helvetica').fontSize(12);
        const paragraphs = humanizedText.split('\n').filter(Boolean);
        paragraphs.forEach((para: string, i: number) => {
          doc.text(para, { align: 'justify' });
          if (i < paragraphs.length - 1) doc.moveDown(0.5);
        });
        doc.end();
      });
      outputMimeType = 'application/pdf';
      outputFileName = 'humanized_document.pdf';
    } else {
      const { Document, Paragraph, TextRun, Packer } = await import('docx');
      const paragraphs = humanizedText.split('\n').filter(Boolean);
      const doc = new Document({
        sections: [{
          properties: {},
          children: paragraphs.map((text: string) =>
            new Paragraph({
              children: [new TextRun({ text, size: 24 })],
              spacing: { after: 200 },
            })
          ),
        }],
      });
      outputBuffer = await Packer.toBuffer(doc);
      outputMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      outputFileName = 'humanized_document.docx';
    }

    try {
      if (orderId) {
        await supabase
          .from('document_orders')
          .update({ status: 'completed', completed_at: new Date().toISOString() })
          .eq('id', orderId);
      }
    } catch (dbErr) {
      console.warn('DB complete update fallback:', dbErr);
    }

    // Return file as base64 for download
    return NextResponse.json({
      success: true,
      fileBase64: outputBuffer.toString('base64'),
      mimeType: outputMimeType,
      fileName: outputFileName,
    });

  } catch (err: any) {
    console.error('Humanize document error:', err);
    return NextResponse.json({ error: 'Failed to humanize document' }, { status: 500 });
  }
}
