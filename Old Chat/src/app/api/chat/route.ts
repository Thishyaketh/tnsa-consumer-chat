import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'
const REQUEST_TIMEOUT_MS = 300000 // 5 minutes for long generations

export const dynamic = 'force-dynamic'



function normalizeModel(modelId: string | undefined): string {
  if (!modelId) return 'NGen3.9-Lite'
  const key = modelId.trim().toLowerCase()
  const map: Record<string, string> = {
    'ngen 3.9 lite': 'NGen3.9-Lite',
    'ngen 3.9 pro': 'NGen3.9-Pro',
    'ngen 3.9 max': 'NGen3.9-Max',
    'ngen3.9-lite': 'NGen3.9-Lite',
    'ngen3.9-pro': 'NGen3.9-Pro',
    'ngen3.9-max': 'NGen3.9-Max',
  }
  return map[key] || modelId
}

// Mock responses for testing
const mockResponses = [
  "I'm TNSA AI, your intelligent assistant. How can I help you today?",
  "That's an interesting question! Let me think about that...",
  "Based on your query, here's what I can tell you:",
  "I understand what you're asking. Here's my response:",
  "Great question! Let me provide you with a detailed answer:",
]

function getRandomMockResponse(prompt: string): string {
  const baseResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)]
  return `${baseResponse}\n\nYou asked: "${prompt}"\n\nThis is a mock response for testing purposes. The actual backend server at ${BACKEND_URL} appears to be unavailable. Please ensure your backend server is running to get real AI responses.`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Extract session information
    const sessionId = body.session_id || 'anonymous_session'
    const userId = body.user_id || 'anonymous_user'
    
    // Handle Gen models - extract base model and system prompt
    let actualModel = normalizeModel(body.model) || 'NGen3.9-Lite'
    let systemPrompt = body.system_prompt || ''
    
    // Check if this is a Gen model (format: "gen:gen_id")
    if (body.model && body.model.startsWith('gen:')) {
      const genId = body.model.replace('gen:', '')
      
      // Try to get Gen data from the request or use fallback
      if (body.gen_data) {
        actualModel = normalizeModel(body.gen_data.model) || 'NGen3.9-Pro'
        systemPrompt = body.gen_data.instructions || systemPrompt
        console.log(`🤖 Using Gen "${body.gen_data.name}" with model ${actualModel}`)
      } else {
        // Fallback for Gen models without data
        actualModel = 'NGen3.9-Pro'
        console.log(`⚠️ Gen ${genId} used without data, falling back to ${actualModel}`)
      }
    }
    
    // Transform the request to match backend expectations
    const backendRequest = {
      model: actualModel,
      prompt: body.message || body.prompt,
      history: body.history || [],
      chat_id: body.chat_id || '',
      session_id: sessionId,
      user_id: userId,
      system_prompt: systemPrompt,
      format: body.format || 'html'
    }

    console.log('🚀 Sending to backend:', backendRequest)
    
    try {
      const response = await fetch(`${BACKEND_URL}/infer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream, application/json',
          'Connection': 'keep-alive',
        },
        body: JSON.stringify(backendRequest),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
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

        const encoder = new TextEncoder()
        const stream = new ReadableStream({
          start(controller) {
            function pump(): Promise<void> {
              if (!reader) {
                controller.error(new Error('Reader is not available'))
                return Promise.resolve()
              }
              
              return reader.read().then(({ done, value }) => {
                if (done) {
                  controller.enqueue(encoder.encode("data: {\"done\": true}\n\n"))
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
            'X-Accel-Buffering': 'no',
          },
        })
      } else {
        // Handle JSON response
        const data = await response.json()
        return NextResponse.json(data)
      }
    } catch (backendError) {
      console.warn('⚠️ Backend unavailable, using mock response:', backendError)
      
      // Return mock response when backend is unavailable
      const mockResponse = getRandomMockResponse(backendRequest.prompt)
      
      return NextResponse.json({
        response: mockResponse,
        model: backendRequest.model,
        chat_id: backendRequest.chat_id,
        mock: true
      })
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