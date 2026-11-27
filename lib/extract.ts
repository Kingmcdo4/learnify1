import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();
const IMAGE_TYPES: Record<string, 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
};

async function pdfText(bytes: Buffer): Promise<string> {
  const mod: any = await import('pdf-parse');
  if (mod.PDFParse) { // pdf-parse 2.x
    const parser = new mod.PDFParse({ data: new Uint8Array(bytes) });
    try { return (await parser.getText()).text; } finally { await parser.destroy?.(); }
  }
  return (await (mod.default ?? mod)(bytes)).text; // pdf-parse 1.x
}

// Turns an uploaded file into plain text. Photos of notes and slides are read with Claude vision.
export async function extractText(bytes: Buffer, name: string): Promise<string> {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') {
    const mod: any = await import('pdf-parse');
    if (mod.PDFParse) {
      const parser = new mod.PDFParse({ data: new Uint8Array(bytes) });
      try { return (await parser.getText()).text; } finally { await parser.destroy?.(); }
    }
    return (await (mod.default ?? mod)(bytes)).text;
  }
  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    return (await mammoth.extractRawText({ buffer: bytes })).value;
  }
  if (ext === 'txt' || ext === 'md') return bytes.toString('utf8');
  if (IMAGE_TYPES[ext]) {
    if (bytes.length > 5_000_000) throw new Error('Image is over 5 MB');
    const res = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5',
      max_tokens: 3000,
      messages: [{
        role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: IMAGE_TYPES[ext], data: bytes.toString('base64') } },
          { type: 'text', text: 'Transcribe all the text in this image (handwriting, slides, whiteboards, textbook pages). Then add one short line for each diagram or chart explaining what it shows. Return plain text only.' },
        ]
      }],
    });
    const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('').trim();
    if (text.length < 40) throw new Error('No readable text found in the image');
    return text;
  }
  throw new Error(`Unsupported file type: .${ext}`);
}
