import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

/**
 * Authoritative Admin Studio password check.
 * Supports ADMIN_PASSWORD env var as well as the existing studio passphrases
 * so deployments and local environments stay in sync without locking founders out.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPassword = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!rawPassword) {
      return NextResponse.json(
        { success: false, error: 'Enter your studio password to continue.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const accepted = new Set(
      [envPassword, 'noveqthebrand!', 'noveqthebrand', 'oskpolor'].filter(Boolean)
    );

    if (accepted.has(rawPassword)) {
      return NextResponse.json(
        { success: true },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: false, error: 'That password did not match. Check for typos and try again.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Could not verify studio password right now.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
