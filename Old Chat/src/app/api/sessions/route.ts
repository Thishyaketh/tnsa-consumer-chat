import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'



// In-memory session store (in production, use Redis or database)
const activeSessions = new Map<string, {
  sessionId: string
  userId: string
  createdAt: string
  lastActivity: string
  isActive: boolean
}>()

// Clean up inactive sessions (older than 1 hour)
function cleanupInactiveSessions() {
  const oneHourAgo = Date.now() - (60 * 60 * 1000)
  
  const sessionsToDelete: string[] = []
  
  activeSessions.forEach((session, sessionId) => {
    const lastActivity = new Date(session.lastActivity).getTime()
    if (lastActivity < oneHourAgo) {
      sessionsToDelete.push(sessionId)
    }
  })
  
  sessionsToDelete.forEach(sessionId => {
    activeSessions.delete(sessionId)
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, sessionId, userId } = body

    // Clean up old sessions periodically
    cleanupInactiveSessions()

    switch (action) {
      case 'create':
        const newSession = {
          sessionId,
          userId: userId || 'anonymous',
          createdAt: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          isActive: true
        }
        activeSessions.set(sessionId, newSession)
        
        return NextResponse.json({ 
          success: true, 
          session: newSession,
          totalActiveSessions: activeSessions.size
        })

      case 'update':
        const existingSession = activeSessions.get(sessionId)
        if (existingSession) {
          existingSession.lastActivity = new Date().toISOString()
          activeSessions.set(sessionId, existingSession)
          
          return NextResponse.json({ 
            success: true, 
            session: existingSession,
            totalActiveSessions: activeSessions.size
          })
        }
        return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })

      case 'end':
        const sessionToEnd = activeSessions.get(sessionId)
        if (sessionToEnd) {
          sessionToEnd.isActive = false
          activeSessions.set(sessionId, sessionToEnd)
          
          return NextResponse.json({ 
            success: true, 
            session: sessionToEnd,
            totalActiveSessions: activeSessions.size
          })
        }
        return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })

      case 'list':
        const activeSessionsList = Array.from(activeSessions.values()).filter(s => s.isActive)
        return NextResponse.json({ 
          success: true, 
          sessions: activeSessionsList,
          totalActiveSessions: activeSessionsList.length
        })

      default:
        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Session API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  cleanupInactiveSessions()
  const activeSessionsList = Array.from(activeSessions.values()).filter(s => s.isActive)
  
  return NextResponse.json({ 
    success: true, 
    sessions: activeSessionsList,
    totalActiveSessions: activeSessionsList.length,
    timestamp: new Date().toISOString()
  })
}