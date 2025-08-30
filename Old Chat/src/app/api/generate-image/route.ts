import { NextRequest, NextResponse } from 'next/server'



export const dynamic = 'force-dynamic'

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000'
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const prompt: string | undefined = body?.prompt
    const model: string = body?.model || 'IGen-1 Nano'
    const width = body?.width
    const height = body?.height
    const num_inference_steps = body?.num_inference_steps
    const guidance_scale = body?.guidance_scale
    const negative_prompt = body?.negative_prompt
    const seed = body?.seed
    const batch_size = body?.batch_size

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json({ success: false, error: 'prompt is required' }, { status: 400 })
    }

    const payload: Record<string, any> = {
      prompt: prompt.trim(),
      model,
    }
    if (width) payload.width = width
    if (height) payload.height = height
    if (num_inference_steps) payload.num_inference_steps = num_inference_steps
    if (guidance_scale) payload.guidance_scale = guidance_scale
    if (negative_prompt) payload.negative_prompt = negative_prompt
    if (seed) payload.seed = seed
    if (batch_size) payload.batch_size = batch_size

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 120000) // 120s

    const primaryBase = getBaseUrl()
    const tryFetch = async (base: string) => {
      const resp = await fetch(`${base}/generate-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      return resp
    }

    let resp: Response
    let usedBase = primaryBase
    try {
      resp = await tryFetch(primaryBase)
    } catch (e: any) {
      // Fallback between 9000 and 8000 if the first host is unreachable
      let fallbackBase = primaryBase.includes(':9000')
        ? primaryBase.replace(':9000', ':8000')
        : primaryBase.includes(':8000')
          ? primaryBase.replace(':8000', ':9000')
          : 'http://localhost:8000'
      try {
        resp = await tryFetch(fallbackBase)
        usedBase = fallbackBase
      } catch (e2: any) {
        clearTimeout(timeout)
        const message = e?.name === 'AbortError' ? 'Request timed out' : (e2?.message || 'fetch failed')
        return NextResponse.json({ success: false, error: message }, { status: 502 })
      }
    }

    clearTimeout(timeout)

    const data = await resp.json().catch(() => ({ success: false, error: 'Invalid JSON from backend' }))
    if (!resp.ok || data?.success === false) {
      return NextResponse.json(
        { success: false, error: data?.error || `Backend error: ${resp.status}` },
        { status: 502 }
      )
    }
    // Normalize image_urls to absolute URLs. Prefer PUBLIC image base (for other devices),
    // otherwise the backend base that responded.
    const publicBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || ''
    const baseForImages = publicBase || usedBase
    const toPublicUrl = (u: string): string => {
      try {
        if (!u) return u
        // If already absolute
        if (/^https?:\/\//i.test(u)) {
          const url = new URL(u)
          if ((url.hostname === 'localhost' || url.hostname === '127.0.0.1') && baseForImages) {
            const pb = new URL(baseForImages)
            return `${pb.origin}${url.pathname}`
          }
          return u
        }
        // Relative path
        const pb = new URL(baseForImages)
        return `${pb.origin}${u.startsWith('/') ? u : `/${u}`}`
      } catch {
        return u
      }
    }
    const normalized = Array.isArray(data?.image_urls)
      ? data.image_urls.map((u: string) => toPublicUrl(u))
      : []
    return NextResponse.json({ ...data, image_urls: normalized })
  } catch (err: any) {
    const message = err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Unknown error'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}


