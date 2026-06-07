import { NextRequest, NextResponse } from 'next/server';
import { PDFParse } from 'pdf-parse';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Convert File object to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const extension = file.name.split('.').pop()?.toLowerCase();
    const isPdf = extension === 'pdf' || file.type === 'application/pdf';
    const isImage =
      file.type.startsWith('image/') ||
      ['png', 'jpg', 'jpeg', 'webp', 'bmp'].includes(extension || '');

    if (isPdf) {
      const parser = new PDFParse({ data: buffer });
      const parsedData = await parser.getText();
      await parser.destroy();

      const text = parsedData.text.trim();
      if (!text) {
        return NextResponse.json(
          {
            error:
              'No selectable text found in this PDF. Please upload page images for OCR, or use a text-based PDF.',
          },
          { status: 422 },
        );
      }

      return NextResponse.json({ text });
    }

    if (isImage) {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      try {
        const result = await worker.recognize(buffer);
        const text = result.data.text.trim();

        if (!text) {
          return NextResponse.json(
            { error: 'OCR could not detect readable text in this image.' },
            { status: 422 },
          );
        }

        return NextResponse.json({ text });
      } finally {
        await worker.terminate();
      }
    }

    return NextResponse.json(
      { error: 'Unsupported file type. Please upload a PDF or image file.' },
      { status: 400 },
    );
  } catch (err: any) {
    console.error('Document Parse API Route Error:', err);
    return NextResponse.json({ 
      error: err.message || 'Failed to parse document' 
    }, { status: 500 });
  }
}
