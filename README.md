# NAQUX AI

Responsive AI workspace built with Next.js, React and TypeScript. The same web interface can be packaged as an Android app with Capacitor.

## Current status
- Responsive dark-first workspace with optional light theme.
- Local browser conversation history.
- File selection UI (file names only; upload processing is not connected).
- AI provider responses, authentication, server-side file processing and cloud-synced history are not connected yet.

## Cloudflare Workers deployment
The project uses Next.js static export and Cloudflare Workers Static Assets. Add these GitHub Actions repository secrets under Settings → Secrets and variables → Actions:
- `CLOUDFLARE_API_TOKEN`: API token with permission to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.

Every push to `main` runs `npm ci`, `npm run build`, then `npx wrangler deploy`. The first successful deployment provides a `workers.dev` URL unless a custom domain is configured.

## Android APK
Capacitor configuration is included. On a machine with Android Studio and Android SDK:
```bash
npm ci
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Build a signed APK/AAB from Android Studio. The web interface is shared between the website and Android app.

## Local development
```bash
npm ci
npm run dev
```

## AI integration
Connect providers through secure server-side endpoints and store provider API keys as Cloudflare Worker secrets. Never put provider API keys in browser code or commit them to Git.
