# JaaS Meeting Demo

A modern React demo application for 8x8 Jitsi as a Service (JaaS) video meetings.

## Features

- Create or join meeting rooms
- User profile customization (name, email, avatar)
- Moderator role support
- Feature toggles (recording, livestreaming, transcription)
- Clean, modern dark UI
- JWT authentication with RS256 signing

## Prerequisites

- Node.js 18+
- A JaaS account with API keys configured
- Your private key file from the JaaS console

## Setup

1. **Install dependencies:**

```bash
npm install
```

2. **Configure environment variables:**

Create a `.env` file in the project root:

```env
VITE_JAAS_APP_ID=vpaas-magic-cookie-306dca24667d4309ab1a682d1e1b513d
VITE_JAAS_KID=vpaas-magic-cookie-306dca24667d4309ab1a682d1e1b513d/353c5e
VITE_JAAS_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
YOUR_PRIVATE_KEY_CONTENT_HERE
-----END RSA PRIVATE KEY-----"
```

Replace `YOUR_PRIVATE_KEY_CONTENT_HERE` with your actual private key content.

3. **Start the development server:**

```bash
npm run dev
```

The app will open at http://localhost:3000

## Usage

1. Enter a room name or click the refresh icon to generate a random one
2. Fill in your name (required) and optionally email/avatar
3. Toggle moderator role and features as needed
4. Click "Join Meeting" to enter the video conference

## Security Note

This demo uses client-side JWT generation for simplicity. In production, you should:

1. Never expose your private key in the browser
2. Generate JWTs on a secure backend server
3. Use short-lived tokens

## Tech Stack

- React 18 + TypeScript
- Vite
- jose (JWT signing)
- Jitsi IFrame API (8x8.vc)

## License

MIT
