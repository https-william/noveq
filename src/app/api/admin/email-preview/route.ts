import { NextRequest, NextResponse } from 'next/server';
import { buildCustomBrandNoteEmail } from '@/services/emailService';

/**
 * Read-only HTML email preview endpoint so the founding team can visually
 * inspect the rendered email layout and wordmark in the browser before sending.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email') || 'preview@noveq.com.ng';

  const { html } = buildCustomBrandNoteEmail({
    recipientEmail: email,
    subject: 'New from NOVEQ',
    heading: 'Handcrafted in Lagos. Built for everyday movement.',
    body:
      'Every NOVEQ pair is cut from soft Nigerian leather and finished by hand — now spanning Women, Men, and Couples sets.\n\nExplore the current collection and find your size online.',
    ctaLabel: 'Explore the collection',
    ctaUrl: 'https://www.noveq.com.ng/shop',
  });

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
