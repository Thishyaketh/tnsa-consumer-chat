import { NextResponse } from 'next/server'

const BACKEND_URL = 'http://localhost:8000'

export async function GET() {
  try {
    // Try to fetch models from backend
    const response = await fetch(`${BACKEND_URL}/models`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (response.ok) {
      const data = await response.json()
      // Filter out 7B models from the API response
      if (data.models && Array.isArray(data.models)) {
        data.models = data.models.filter((model: string) => 
          !model.toLowerCase().includes('7b')
        )
      }
      return NextResponse.json(data)
    } else {
      // Fallback models if backend is not available
      return NextResponse.json({
        models: [
          'NGen3.9-Lite',
          'NGen3.9-Pro'
        ]
      })
    }
  } catch (error) {
    console.error('Failed to fetch models from backend:', error)
    
    // Fallback models
    return NextResponse.json({
      models: [
        'NGen3.9-Lite',
        'NGen3.9-Pro'
      ]
    })
  }
}