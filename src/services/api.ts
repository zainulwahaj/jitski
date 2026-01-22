import type { UserInfo, MeetingFeatures } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function generateJWT(
  user: UserInfo,
  roomName: string,
  features: MeetingFeatures
): Promise<{ jwt: string; fullRoomName: string }> {
  const response = await fetch(`${API_URL}/api/jwt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isModerator: user.isModerator
      },
      roomName,
      features: {
        recording: features.recording,
        livestreaming: features.livestreaming,
        transcription: features.transcription
      }
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to generate JWT')
  }

  const data = await response.json()
  return {
    jwt: data.jwt,
    fullRoomName: data.roomName
  }
}

export function createTranscriptStream(
  roomName: string,
  onChunk: (chunk: TranscriptChunk) => void,
  onReady: (downloadUrl: string) => void,
  onError: (error: Error) => void
): () => void {
  const eventSource = new EventSource(`${API_URL}/api/transcripts/${roomName}/stream`)

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      
      switch (data.type) {
        case 'CONNECTED':
          console.log('[Transcript] Connected to stream')
          break
        case 'TRANSCRIPTION_CHUNK':
          onChunk(data.chunk)
          break
        case 'TRANSCRIPTION_READY':
          onReady(data.downloadUrl)
          break
        case 'ROOM_ENDED':
          console.log('[Transcript] Room ended')
          eventSource.close()
          break
      }
    } catch (err) {
      console.error('Failed to parse SSE message:', err)
    }
  }

  eventSource.onerror = (err) => {
    console.error('SSE error:', err)
    onError(new Error('Lost connection to transcript stream'))
  }

  return () => {
    eventSource.close()
  }
}

export interface TranscriptChunk {
  id: string
  text: string
  language: string
  participant: {
    id: string
    name: string
    email: string
  }
  timestamp: number
}
