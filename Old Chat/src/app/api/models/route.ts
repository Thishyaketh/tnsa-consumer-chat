import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'



export async function GET() {
  try {
    // Return the available models
    const models = [
      'NGen3.9-Lite',
      'NGen3.9-Pro', 
      'NGen3.9-Max'
    ]

    return NextResponse.json({
      models,
      success: true
    })
  } catch (error) {
    console.error('Models API error:', error)
    
    // Fallback models
    return NextResponse.json({
      models: [
        'NGen3.9-Lite',
        'NGen3.9-Pro', 
        'NGen3.9-Max'
      ],
      success: true
    })
  }
}