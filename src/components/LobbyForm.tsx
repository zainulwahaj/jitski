import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { UserInfo, MeetingFeatures, MeetingConfig } from '../types'
import { generateRandomRoomName, isValidRoomName } from '../services/room'
import styles from './LobbyForm.module.css'

interface LobbyFormProps {
  onJoin: (config: MeetingConfig) => void
}

export function LobbyForm({ onJoin }: LobbyFormProps) {
  const [roomName, setRoomName] = useState('')
  const [userName, setUserName] = useState('')
  const [email, setEmail] = useState('')
  const [isModerator, setIsModerator] = useState(true)
  const [features, setFeatures] = useState<MeetingFeatures>({
    recording: true,
    livestreaming: true,
    transcription: true,
    lobbyEnabled: true
  })
  const [error, setError] = useState('')
  const [showShareLink, setShowShareLink] = useState(false)
  const [generatedLink, setGeneratedLink] = useState('')
  const [copied, setCopied] = useState(false)

  const handleGenerateRoom = () => {
    setRoomName(generateRandomRoomName())
    setError('')
    setShowShareLink(false)
  }

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!roomName.trim()) {
      setError('Please enter a room name')
      return
    }

    if (!isValidRoomName(roomName)) {
      setError('Room name must be 3-50 characters and contain only letters, numbers, hyphens, and underscores')
      return
    }

    if (!userName.trim()) {
      setError('Please enter your name')
      return
    }

    const link = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomName.trim())}`
    setGeneratedLink(link)
    setShowShareLink(true)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const input = document.createElement('input')
      input.value = generatedLink
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleStartMeeting = () => {
    const user: UserInfo = {
      id: uuidv4(),
      name: userName.trim(),
      email: email.trim() || `dr.${userName.toLowerCase().replace(/\s+/g, '.')}@clinic.local`,
      avatar: '',
      isModerator
    }

    onJoin({
      roomName: roomName.trim(),
      user,
      features
    })
  }

  const toggleFeature = (feature: keyof MeetingFeatures) => {
    setFeatures(prev => ({ ...prev, [feature]: !prev[feature] }))
  }

  if (showShareLink) {
    return (
      <div className={styles.container}>
        <div className={styles.backdrop} />
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.logoSuccess}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.logoIcon}>
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className={styles.title}>Meeting Created!</h1>
            <p className={styles.subtitle}>Share this link with your patient</p>
          </div>

          <div className={styles.linkSection}>
            <label className={styles.label}>Patient Invite Link</label>
            <div className={styles.linkBox}>
              <input
                type="text"
                value={generatedLink}
                readOnly
                className={styles.linkInput}
              />
              <button onClick={handleCopyLink} className={styles.copyBtn}>
                {copied ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className={styles.roomInfo}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Room</span>
              <span className={styles.infoValue}>{roomName}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Doctor</span>
              <span className={styles.infoValue}>{userName}</span>
            </div>
          </div>

          <div className={styles.actions}>
            <button onClick={handleStartMeeting} className={styles.joinBtn}>
              <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="3" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Start Consultation
            </button>
            <button onClick={() => setShowShareLink(false)} className={styles.backLink}>
              ← Edit Meeting Details
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.backdrop} />
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <svg viewBox="0 0 24 24" fill="none" className={styles.logoIcon}>
              <path d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className={styles.title}>Doctor Portal</h1>
          <p className={styles.subtitle}>Create a consultation room</p>
        </div>

        <form onSubmit={handleCreateMeeting} className={styles.form}>
          <div className={styles.section}>
            <label className={styles.label}>Consultation Room</label>
            <div className={styles.roomInput}>
              <input
                type="text"
                value={roomName}
                onChange={(e) => {
                  setRoomName(e.target.value)
                  setError('')
                }}
                placeholder="Enter room name"
                className={styles.input}
              />
              <button
                type="button"
                onClick={handleGenerateRoom}
                className={styles.generateBtn}
                title="Generate random room name"
              >
                <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>

          <div className={styles.section}>
            <label className={styles.label}>Your Information</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value)
                setError('')
              }}
              placeholder="Dr. Your Name *"
              className={styles.input}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional)"
              className={styles.input}
            />
          </div>

          <div className={styles.section}>
            <label className={styles.label}>Security & Features</label>
            <div className={styles.toggleGroup}>
              <button
                type="button"
                onClick={() => toggleFeature('lobbyEnabled')}
                className={`${styles.toggle} ${features.lobbyEnabled ? styles.toggleActive : ''} ${styles.toggleWide}`}
              >
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Waiting Room
              </button>
              <button
                type="button"
                onClick={() => setIsModerator(!isModerator)}
                className={`${styles.toggle} ${isModerator ? styles.toggleActive : ''}`}
              >
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Host Controls
              </button>
              <button
                type="button"
                onClick={() => toggleFeature('recording')}
                className={`${styles.toggle} ${features.recording ? styles.toggleActive : ''}`}
              >
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Recording
              </button>
              <button
                type="button"
                onClick={() => toggleFeature('transcription')}
                className={`${styles.toggle} ${features.transcription ? styles.toggleActive : ''}`}
              >
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Transcription
              </button>
            </div>
            {features.lobbyEnabled && (
              <p className={styles.securityNote}>
                <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
                  <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Patients will wait until you admit them
              </p>
            )}
          </div>

          {error && (
            <div className={styles.error}>
              <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {error}
            </div>
          )}

          <button type="submit" className={styles.joinBtn}>
            <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
              <path d="M12 4v16m8-8H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Create Consultation
          </button>
        </form>
      </div>
    </div>
  )
}
