# NAQUX AI

Unified AI workspace built with Next.js, TypeScript, and React.

## Current status

The repository now contains the initial Next.js application foundation and a responsive chat interface.

**Important:** The chat screen is currently a frontend preview. It does not yet call OpenAI, Gemini, Claude, or another model. Provider adapters, secure server-side API routes, authentication, persistent chat history, and file processing are planned follow-up work.

## Requirements

- Node.js 20.9+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security

Provider API keys must be stored in server-side environment variables (for example, in the deployment platform's environment settings). Never commit API keys to this repository or expose them in browser code.

## Roadmap

1. Secure provider adapter layer and server-side chat endpoint.
2. Provider/model selection for OpenAI, Gemini, and Claude.
3. Authentication and persistent chat history.
4. File and image input.
5. Search and tool integrations.
6. Usage controls and deployment configuration.
