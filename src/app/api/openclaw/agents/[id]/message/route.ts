import { NextResponse } from 'next/server'

const GATEWAY_URL = process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'http://localhost:18789'
const GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { message } = await request.json()
    const sessionKey = decodeURIComponent(params.id)
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    if (GATEWAY_TOKEN) {
      headers['Authorization'] = `Bearer ${GATEWAY_TOKEN}`
    }

    const res = await fetch(`${GATEWAY_URL}/sessions/send`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        sessionKey,
        message,
      }),
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Failed to send message' },
        { status: res.status }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Gateway unreachable' },
      { status: 503 }
    )
  }
}
