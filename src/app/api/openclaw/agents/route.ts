import { NextResponse } from 'next/server'

const GATEWAY_URL = process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'http://localhost:18789'
const GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN

export async function GET() {
  try {
    const headers: HeadersInit = {}
    if (GATEWAY_TOKEN) {
      headers['Authorization'] = `Bearer ${GATEWAY_TOKEN}`
    }

    const res = await fetch(`${GATEWAY_URL}/sessions/list`, {
      headers,
      cache: 'no-store',
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch agents', sessions: [] },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Gateway unreachable', sessions: [] },
      { status: 503 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { label, task } = await request.json()
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    if (GATEWAY_TOKEN) {
      headers['Authorization'] = `Bearer ${GATEWAY_TOKEN}`
    }

    const res = await fetch(`${GATEWAY_URL}/sessions/spawn`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        label: label || `Agent-${Date.now()}`,
        task,
      }),
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Failed to spawn agent' },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Gateway unreachable' },
      { status: 503 }
    )
  }
}
