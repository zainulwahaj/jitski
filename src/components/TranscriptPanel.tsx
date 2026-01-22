import { useState, useEffect, useRef } from 'react'
import type { TranscriptChunk } from '../services/api'
import { createTranscriptStream } from '../services/api'
import styles from './TranscriptPanel.module.css'

interface TranscriptPanelProps {
  roomName: string
  isVisible: boolean
  onToggle: () => void
}

export function TranscriptPanel({ roomName, isVisible, onToggle }: TranscriptPanelProps) {
  const [chunks, setChunks] = useState<TranscriptChunk[]>([])
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!roomName) return

    setIsConnected(true)
    setError(null)

    const cleanup = createTranscriptStream(
      roomName,
      (chunk) => {
        setChunks(prev => [...prev, chunk])
      },
      (url) => {
        setDownloadUrl(url)
      },
      (err) => {
        setError(err.message)
        setIsConnected(false)
      }
    )

    return cleanup
  }, [roomName])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chunks])

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  if (!isVisible) {
    return (
      <button className={styles.toggleBtn} onClick={onToggle} title="Show Transcript">
        <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.title}>
          <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Live Transcript
          {isConnected && <span className={styles.liveIndicator}>LIVE</span>}
        </div>
        <button className={styles.closeBtn} onClick={onToggle}>
          <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
            <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {error && (
        <div className={styles.error}>
          <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          {error}
        </div>
      )}

      <div className={styles.content} ref={scrollRef}>
        {chunks.length === 0 ? (
          <div className={styles.empty}>
            <svg viewBox="0 0 24 24" fill="none" width="32" height="32">
              <path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p>Waiting for speech...</p>
            <span>Transcription will appear here in real-time</span>
          </div>
        ) : (
          <div className={styles.chunks}>
            {chunks.map((chunk) => (
              <div key={chunk.id} className={styles.chunk}>
                <div className={styles.chunkHeader}>
                  <div className={styles.avatar}>
                    {getInitials(chunk.participant.name)}
                  </div>
                  <span className={styles.speaker}>{chunk.participant.name}</span>
                  <span className={styles.time}>{formatTime(chunk.timestamp)}</span>
                </div>
                <p className={styles.text}>{chunk.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {downloadUrl && (
        <div className={styles.footer}>
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className={styles.downloadBtn}>
            <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Download Full Transcript
          </a>
        </div>
      )}
    </div>
  )
}
