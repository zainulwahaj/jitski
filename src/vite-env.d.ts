/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_JAAS_APP_ID: string
  readonly VITE_JAAS_KID: string
  readonly VITE_JAAS_PRIVATE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface JitsiMeetExternalAPI {
  new (domain: string, options: JitsiMeetExternalAPIOptions): JitsiMeetExternalAPIInstance
}

interface JitsiMeetExternalAPIOptions {
  roomName: string
  parentNode: HTMLElement
  jwt?: string
  width?: string | number
  height?: string | number
  configOverwrite?: Record<string, unknown>
  interfaceConfigOverwrite?: Record<string, unknown>
  userInfo?: {
    displayName?: string
    email?: string
  }
}

interface JitsiMeetExternalAPIInstance {
  dispose: () => void
  executeCommand: (command: string, ...args: unknown[]) => void
  addEventListener: (event: string, listener: (...args: unknown[]) => void) => void
  removeEventListener: (event: string, listener: (...args: unknown[]) => void) => void
  getParticipantsInfo: () => unknown[]
  getVideoQuality: () => unknown
  isVideoMuted: () => Promise<boolean>
  isAudioMuted: () => Promise<boolean>
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: JitsiMeetExternalAPI
  }
}
