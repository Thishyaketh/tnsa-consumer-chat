import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = 'http://localhost:8000'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Transform the request to match backend expectations
    const backendRequest = {
      model: body.model || 'NGen3.9-Lite',
      prompt: body.message || body.prompt,
      history: body.history || [],
      chat_id: body.chat_id || '',
      format: body.format || 'html'
    }

    console.log('🚀 Sending to backend:', backendRequest)
    
    const response = await fetch(`${BACKEND_URL}/infer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendRequest),
    })

    console.log('📡 Backend response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Backend error:', errorText)
      throw new Error(`Backend error: ${response.status} - ${errorText}`)
    }

    // Check if it's a streaming response
    const contentType = response.headers.get('content-type')
    if (contentType?.includes('text/event-stream') || contentType?.includes('text/plain')) {
      // Handle streaming response
      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }

      const stream = new ReadableStream({
        start(controller) {
          function pump(): Promise<void> {
            return reader.read().then(({ done, value }) => {
              if (done) {
                controller.close()
                return
              }
              controller.enqueue(value)
              return pump()
            }).catch(error => {
              console.error('Stream error:', error)
              controller.error(error)
            })
          }
          return pump()
        }
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })
    } else {
      // Handle JSON response
      const data = await response.json()
      return NextResponse.json(data)
    }
  } catch (error) {
    console.error('❌ Chat API error:', error)
    
    // Return a more detailed error response
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    )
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