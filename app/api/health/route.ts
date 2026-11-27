import { NextResponse } from 'next/server';

// For uptime checks.
export function GET() { return NextResponse.json({ ok: true }); }
