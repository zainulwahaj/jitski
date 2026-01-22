import { useState, useEffect } from 'react'
import { LobbyForm } from './components/LobbyForm'
import { JitsiMeeting } from './components/JitsiMeeting'
import { PatientJoin } from './components/PatientJoin'
import type { MeetingConfig } from './types'

type AppView = 'lobby' | 'meeting' | 'patient-join'

function App() {
  const [view, setView] = useState<AppView>('lobby')
  const [meetingConfig, setMeetingConfig] = useState<MeetingConfig | null>(null)
  const [roomFromUrl, setRoomFromUrl] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const room = params.get('room')
    if (room) {
      setRoomFromUrl(room)
      setView('patient-join')
    }
  }, [])

  const handleDoctorJoin = (config: MeetingConfig) => {
    setMeetingConfig(config)
    setView('meeting')
  }

  const handlePatientJoin = (config: MeetingConfig) => {
    setMeetingConfig(config)
    setView('meeting')
  }

  const handleLeave = () => {
    setMeetingConfig(null)
    setRoomFromUrl(null)
    setView('lobby')
    window.history.replaceState({}, '', window.location.pathname)
  }

  if (view === 'meeting' && meetingConfig) {
    return <JitsiMeeting config={meetingConfig} onLeave={handleLeave} />
  }

  if (view === 'patient-join' && roomFromUrl) {
    return <PatientJoin roomName={roomFromUrl} onJoin={handlePatientJoin} onBack={() => {
      setRoomFromUrl(null)
      setView('lobby')
      window.history.replaceState({}, '', window.location.pathname)
    }} />
  }

  return <LobbyForm onJoin={handleDoctorJoin} />
}

export default App
