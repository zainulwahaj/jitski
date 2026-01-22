import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { MeetingConfig } from '../types'
import styles from './PatientJoin.module.css'

interface PatientJoinProps {
  roomName: string
  onJoin: (config: MeetingConfig) => void
  onBack: () => void
}

export function PatientJoin({ roomName, onJoin, onBack }: PatientJoinProps) {
  const [patientName, setPatientName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!patientName.trim()) {
      setError('Please enter your name to join')
      return
    }

    onJoin({
      roomName,
      user: {
        id: uuidv4(),
        name: patientName.trim(),
        email: '',
        avatar: '',
        isModerator: false
      },
      features: {
        recording: false,
        livestreaming: false,
        transcription: false,
        lobbyEnabled: false
      }
    })
  }

  return (
    <div className={styles.container}>
      <div className={styles.backdrop} />
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <svg viewBox="0 0 24 24" fill="none" className={styles.logoIcon}>
              <path d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className={styles.title}>Join Consultation</h1>
          <p className={styles.subtitle}>Your doctor is waiting for you</p>
        </div>

        <div className={styles.roomBadge}>
          <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
            <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="3" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>Room: <strong>{roomName}</strong></span>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Your Name</label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => {
                setPatientName(e.target.value)
                setError('')
              }}
              placeholder="Enter your name"
              className={styles.input}
              autoFocus
            />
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
              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="3" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Join Consultation
          </button>

          <button type="button" onClick={onBack} className={styles.backBtn}>
            ← Back to Home
          </button>
        </form>
      </div>
    </div>
  )
}
