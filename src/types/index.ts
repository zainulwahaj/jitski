export interface UserInfo {
  id: string
  name: string
  email: string
  avatar: string
  isModerator: boolean
}

export interface MeetingFeatures {
  recording: boolean
  livestreaming: boolean
  transcription: boolean
  lobbyEnabled: boolean
}

export interface MeetingConfig {
  roomName: string
  user: UserInfo
  features: MeetingFeatures
}

export interface JwtPayload {
  aud: string
  context: {
    user: {
      id: string
      name: string
      avatar: string
      email: string
      moderator: string
    }
    features: {
      livestreaming: string
      recording: string
      transcription: string
    }
  }
  exp: number
  iss: string
  nbf: number
  room: string
  sub: string
}
