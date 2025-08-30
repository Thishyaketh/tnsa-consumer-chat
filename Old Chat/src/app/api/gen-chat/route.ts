import { NextRequest } from 'next/server'

const BACKEND_URL = 'http://localhost:8000'

const DEFAULT_GENS = [
  {
    id: 'creative-writer',
    instructions: 'You are a creative writing assistant. Help users craft engaging stories, articles, and creative content with vivid descriptions and compelling narratives.',
    model: 'NGen3.9-Pro'
  },
  {
    id: 'code-assistant',
    instructions: 'You are an expert programming assistant. Help users write, debug, and optimize code across multiple programming languages. Provide clear explanations and best practices.',
    model: 'NGen3.9-Pro'
  },
  {
    id: 'business-analyst',
    instructions: 'You are a business analyst. Help users with market analysis, business strategy, financial planning, and data-driven insights.',
    model: 'NGen3.9-Lite'
  }
]

export async function POST(request: NextRequest) {
  try {
    const { gen_id, message } = await request.json()
    console.log('Gen chat API received:', { gen_id, message })
    
    if (!gen_id || !message) {
      throw new Error('gen_id and message are required')
    }

    // Find the gen (in a real app, this would come from a database)
    const gen = DEFAULT_GENS.find(g => g.id === gen_id)
    
    if (!gen) {
      throw new Error('Gen not found')
    }

    // Create conversation history with system prompt
    const conversation_history = [
      { role: 'system', content: gen.instructions },
      { role: 'user', content: message }
    ]

    const backendRequest = {
      model: gen.model,
      prompt: message,
      chat_id: `gen_${gen_id}_${Date.now()}`,
      history: conversation_history,
      format: 'html'
    }

    console.log('Sending gen request to backend:', backendRequest)

    const response = await fetch(`${BACKEND_URL}/infer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendRequest),
    })

    if (!response.ok) {
      console.error('Backend error:', response.status, response.statusText)
      throw new Error(`Backend error: ${response.status}`)
    }

    // Return the streaming response
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  } catch (error) {
    console.error('Gen chat API error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    // Return error as SSE stream
    const errorStream = new ReadableStream({
      start(controller) {
        controller.enqueue(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
        controller.close()
      }
    })
    
    return new Response(errorStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  }
}