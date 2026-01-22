import { useEffect, useRef, useCallback, useState } from 'react'
import type { MeetingConfig } from '../types'
import { generateJWT } from '../services/api'
import { TranscriptPanel } from './TranscriptPanel'
import styles from './JitsiMeeting.module.css'

interface JitsiMeetingProps {
  config: MeetingConfig
  onLeave: () => void
}

export function JitsiMeeting({ config, onLeave }: JitsiMeetingProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<JitsiMeetExternalAPIInstance | null>(null)
  const [showTranscript, setShowTranscript] = useState(true)
  const [isTranscribing, setIsTranscribing] = useState(false)

  const initMeeting = useCallback(async () => {
    if (!containerRef.current || apiRef.current) return

    try {
      const { jwt, fullRoomName } = await generateJWT(config.user, config.roomName, config.features)

      const api = new window.JitsiMeetExternalAPI('8x8.vc', {
        roomName: fullRoomName,
        parentNode: containerRef.current,
        jwt,
        width: '100%',
        height: '100%',
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          disableDeepLinking: true,
          prejoinPageEnabled: true,
          enableClosePage: false,
          defaultLanguage: 'en',
          
          lobby: {
            autoKnock: true,
            enableChat: true
          },
          
          securityUi: {
            hideLobbyButton: false,
            disableLobbyPassword: false
          },

          transcription: {
            enabled: true,
            autoTranscribeOnRecord: true
          },
          
          toolbarButtons: [
            'camera',
            'chat',
            'closedcaptions',
            'desktop',
            'download',
            'embedmeeting',
            'etherpad',
            'feedback',
            'filmstrip',
            'fullscreen',
            'hangup',
            'help',
            'highlight',
            'invite',
            'linktosalesforce',
            'livestreaming',
            'microphone',
            'noisesuppression',
            'participants-pane',
            'profile',
            'raisehand',
            'recording',
            'security',
            'select-background',
            'settings',
            'shareaudio',
            'sharedvideo',
            'shortcuts',
            'stats',
            'tileview',
            'toggle-camera',
            'transcribing',
            'videoquality',
            'whiteboard',
            '__end'
          ]
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          SHOW_CHROME_EXTENSION_BANNER: false,
          MOBILE_APP_PROMO: false,
          HIDE_INVITE_MORE_HEADER: false
        },
        userInfo: {
          displayName: config.user.name,
          email: config.user.email
        }
      })

      api.addEventListener('readyToClose', () => {
        onLeave()
      })

      api.addEventListener('videoConferenceLeft', () => {
        onLeave()
      })

      api.addEventListener('videoConferenceJoined', () => {
        console.log('[Meeting] Conference joined!')
        
        if (config.user.isModerator && config.features.lobbyEnabled) {
          api.executeCommand('toggleLobby', true)
        }
        
        if (config.features.transcription) {
          console.log('[Transcription] Auto-starting transcription via toggleSubtitles...')
          setTimeout(() => {
            api.executeCommand('toggleSubtitles')
            console.log('[Transcription] toggleSubtitles command executed!')
          }, 2000)
        }
      })

      api.addEventListener('transcribingStatusChanged', (event: { on: boolean; language?: string }) => {
        console.log('[Transcription] Status changed:', event.on ? 'ON' : 'OFF')
        setIsTranscribing(event.on)
      })

      apiRef.current = api
    } catch (error) {
      console.error('Failed to initialize meeting:', error)
      alert('Failed to join meeting. Please check your configuration and ensure the backend server is running.')
      onLeave()
    }
  }, [config, onLeave])

  useEffect(() => {
    const checkAndInit = () => {
      if (window.JitsiMeetExternalAPI) {
        initMeeting()
      } else {
        setTimeout(checkAndInit, 100)
      }
    }

    checkAndInit()

    return () => {
      if (apiRef.current) {
        apiRef.current.dispose()
        apiRef.current = null
      }
    }
  }, [initMeeting])


  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.roomInfo}>
          <span className={styles.roomLabel}>Room:</span>
          <span className={styles.roomName}>{config.roomName}</span>
          {isTranscribing && (
            <span className={styles.transcribingBadge}>
              <span className={styles.recordDot} />
              Transcribing
            </span>
          )}
        </div>
        <div className={styles.actions}>
          {config.features.transcription && (
            <span className={`${styles.transcriptStatus} ${isTranscribing ? styles.active : ''}`}>
              {isTranscribing ? (
                <>
                  <span className={styles.recordDot} />
                  Transcribing...
                </>
              ) : (
                'Click CC in toolbar to start transcription'
              )}
            </span>
          )}
          <button className={styles.leaveBtn} onClick={onLeave}>
            Leave Meeting
          </button>
        </div>
      </div>
      <div className={styles.meetingWrapper}>
        <div 
          ref={containerRef} 
          className={styles.meeting} 
          style={{ width: showTranscript ? 'calc(100% - 380px)' : '100%' }}
        />
        {config.features.transcription && (
          <TranscriptPanel
            roomName={config.roomName}
            isVisible={showTranscript}
            onToggle={() => setShowTranscript(!showTranscript)}
          />
        )}
      </div>
    </div>
  )
}
