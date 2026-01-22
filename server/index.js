import express from 'express'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'
import * as jose from 'jose'
import dotenv from 'dotenv'

dotenv.config({ path: '../.env' })

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

const APP_ID = process.env.VITE_JAAS_APP_ID
const KID = process.env.VITE_JAAS_KID
const PRIVATE_KEY = process.env.VITE_JAAS_PRIVATE_KEY

const transcripts = new Map()
const sseClients = new Map()
const processedEvents = new Set()

app.post('/api/jwt', async (req, res) => {
  try {
    const { user, roomName, features } = req.body

    if (!user || !roomName) {
      return res.status(400).json({ error: 'Missing user or roomName' })
    }

    if (!PRIVATE_KEY) {
      return res.status(500).json({ error: 'Private key not configured' })
    }

    const privateKey = await jose.importPKCS8(PRIVATE_KEY, 'RS256')

    const now = Math.floor(Date.now() / 1000)
    const exp = now + 7200

    const payload = {
      aud: 'jitsi',
      context: {
        user: {
          id: user.id || uuidv4(),
          name: user.name,
          avatar: user.avatar || '',
          email: user.email || '',
          moderator: user.isModerator ? 'true' : 'false'
        },
        features: {
          livestreaming: features?.livestreaming ? 'true' : 'false',
          recording: features?.recording ? 'true' : 'false',
          transcription: features?.transcription ? 'true' : 'false'
        }
      },
      iss: 'chat',
      nbf: now,
      room: roomName,
      sub: APP_ID
    }

    const jwt = await new jose.SignJWT(payload)
      .setProtectedHeader({ alg: 'RS256', kid: KID, typ: 'JWT' })
      .setIssuedAt()
      .setExpirationTime(exp)
      .sign(privateKey)

    res.json({ jwt, roomName: `${APP_ID}/${roomName}` })
  } catch (error) {
    console.error('JWT generation error:', error)
    res.status(500).json({ error: 'Failed to generate JWT' })
  }
})

app.post('/webhook/jaas', (req, res) => {
  const event = req.body
  
  console.log(`[Webhook] Received: ${event.eventType}`, {
    sessionId: event.sessionId,
    fqn: event.fqn,
    timestamp: event.timestamp
  })

  if (processedEvents.has(event.idempotencyKey)) {
    console.log(`[Webhook] Duplicate event ignored: ${event.idempotencyKey}`)
    return res.status(200).send('OK')
  }
  processedEvents.add(event.idempotencyKey)

  if (processedEvents.size > 10000) {
    const entries = Array.from(processedEvents)
    entries.slice(0, 5000).forEach(key => processedEvents.delete(key))
  }

  const sessionId = event.sessionId
  const roomName = event.fqn?.split('/')[1]

  switch (event.eventType) {
    case 'TRANSCRIPTION_CHUNK_RECEIVED':
      handleTranscriptionChunk(sessionId, roomName, event)
      break

    case 'TRANSCRIPTION_UPLOADED':
      handleTranscriptionUploaded(sessionId, roomName, event)
      break

    case 'ROOM_CREATED':
      console.log(`[Room] Created: ${roomName}`)
      transcripts.set(sessionId, { roomName, chunks: [], downloadUrl: null })
      break

    case 'ROOM_DESTROYED':
      console.log(`[Room] Destroyed: ${roomName}`)
      broadcastToRoom(roomName, { type: 'ROOM_ENDED', sessionId })
      break

    case 'PARTICIPANT_JOINED':
      console.log(`[Participant] Joined: ${event.data?.name}`)
      break

    case 'PARTICIPANT_LEFT':
      console.log(`[Participant] Left: ${event.data?.name}`)
      break

    default:
      console.log(`[Webhook] Unhandled event: ${event.eventType}`)
  }

  res.status(200).send('OK')
})

function handleTranscriptionChunk(sessionId, roomName, event) {
  const chunk = {
    id: event.data.messageID,
    text: event.data.final,
    language: event.data.language,
    participant: {
      id: event.data.participant?.id,
      name: event.data.participant?.name,
      email: event.data.participant?.email
    },
    timestamp: event.timestamp
  }

  console.log(`[Transcription] ${chunk.participant.name}: "${chunk.text}"`)

  if (!transcripts.has(sessionId)) {
    transcripts.set(sessionId, { roomName, chunks: [], downloadUrl: null })
  }
  transcripts.get(sessionId).chunks.push(chunk)

  broadcastToRoom(roomName, {
    type: 'TRANSCRIPTION_CHUNK',
    chunk
  })
}

function handleTranscriptionUploaded(sessionId, roomName, event) {
  const downloadUrl = event.data.preAuthenticatedLink

  console.log(`[Transcription] Full transcript available: ${downloadUrl}`)

  if (transcripts.has(sessionId)) {
    transcripts.get(sessionId).downloadUrl = downloadUrl
  }

  broadcastToRoom(roomName, {
    type: 'TRANSCRIPTION_READY',
    downloadUrl,
    sessionId
  })
}

function broadcastToRoom(roomName, data) {
  const clients = sseClients.get(roomName) || []
  const message = `data: ${JSON.stringify(data)}\n\n`
  
  clients.forEach(res => {
    try {
      res.write(message)
    } catch (err) {
      console.error('SSE write error:', err)
    }
  })
}

app.get('/api/transcripts/:roomName/stream', (req, res) => {
  const { roomName } = req.params

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')

  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', roomName })}\n\n`)

  if (!sseClients.has(roomName)) {
    sseClients.set(roomName, [])
  }
  sseClients.get(roomName).push(res)

  console.log(`[SSE] Client connected to room: ${roomName}`)

  req.on('close', () => {
    const clients = sseClients.get(roomName) || []
    const index = clients.indexOf(res)
    if (index > -1) {
      clients.splice(index, 1)
    }
    console.log(`[SSE] Client disconnected from room: ${roomName}`)
  })
})

app.get('/api/transcripts/:sessionId', (req, res) => {
  const { sessionId } = req.params
  const transcript = transcripts.get(sessionId)

  if (!transcript) {
    return res.status(404).json({ error: 'Transcript not found' })
  }

  res.json(transcript)
})

app.post('/provisioning', (req, res) => {
  const { fqn } = req.body
  console.log(`[Provisioning] Settings requested for room: ${fqn}`)
  
  res.json({
    lobbyEnabled: false,
    transcriberType: 'EGHT_WHISPER'
  })
})

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    appId: APP_ID ? 'configured' : 'missing',
    kid: KID ? 'configured' : 'missing',
    privateKey: PRIVATE_KEY ? 'configured' : 'missing'
  })
})

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║           JaaS Webhook Server Running                         ║
╠═══════════════════════════════════════════════════════════════╣
║  Port: ${PORT}                                                   ║
║  JWT Endpoint: POST /api/jwt                                  ║
║  Webhook Endpoint: POST /webhook/jaas                         ║
║  Transcript Stream: GET /api/transcripts/:roomName/stream     ║
╠═══════════════════════════════════════════════════════════════╣
║  To expose webhooks publicly, use ngrok:                      ║
║  npx ngrok http ${PORT}                                          ║
║                                                               ║
║  Then add the ngrok URL to JaaS Console > Webhooks:           ║
║  https://your-ngrok-url.ngrok.io/webhook/jaas                 ║
╚═══════════════════════════════════════════════════════════════╝
  `)
})
