import { NextResponse } from 'next/server'

const GATEWAY_URL = process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'http://localhost:18789'
const GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN

export async function GET() {
  try {
    const headers: HeadersInit = {}
    if (GATEWAY_TOKEN) {
      headers['Authorization'] = `Bearer ${GATEWAY_TOKEN}`
    }

    const res = await fetch(`${GATEWAY_URL}/status`, {
      headers,
      cache: 'no-store',
    })

    if (!res.ok) {
      return NextResponse.json(
        { status: 'error', connected: false },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json({ ...data, connected: true })
  } catch (error) {
    return NextResponse.json(
      { status: 'unreachable', connected: false },
      { status: 503 }
    )
  }
}
