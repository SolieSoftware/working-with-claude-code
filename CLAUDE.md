# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (uses Turbopack)
npm run dev

# Build
npm run build

# Lint
npm run lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/components/editor/__tests__/file-tree.test.tsx

# Reset the database
npm run db:reset
```

## Architecture

UIGen is a Next.js 15 (App Router) application that lets users describe React components in a chat interface, then generates and live-previews them using Claude.

### Core data flow

1. **Chat** (`/api/chat/route.ts`) — The POST handler receives messages and the serialized virtual file system, reconstructs a `VirtualFileSystem`, calls `streamText` with two AI tools (`str_replace_editor`, `file_manager`), and persists the result to SQLite via Prisma for authenticated users.

2. **Virtual file system** (`src/lib/file-system.ts`) — An in-memory tree of `FileNode` objects (never touches disk). The AI manipulates it exclusively through the two tools. It supports `serialize()`/`deserializeFromNodes()` for round-tripping through JSON (used to pass state to the API route on every request).

3. **Live preview** (`src/components/preview/PreviewFrame.tsx`) — Watches `refreshTrigger` from `FileSystemContext`, calls `createImportMap`/`createPreviewHTML` from `src/lib/transform/jsx-transformer.ts` to build a self-contained HTML document with an importmap, and sets it as the iframe's `srcdoc`. Babel standalone is used in-browser to transpile JSX.

4. **AI tools** — `str_replace_editor` (create/str_replace/insert commands) and `file_manager` (rename/delete). Both operate on the server-side `VirtualFileSystem` instance during generation, but tool call events are also handled client-side in `FileSystemContext.handleToolCall` to keep the UI in sync in real time.

### Context providers

- `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) — Holds the `VirtualFileSystem` instance and `selectedFile`. Exposes `handleToolCall` which the chat hook calls on each AI tool invocation to update the UI incrementally.
- `ChatProvider` (`src/lib/contexts/chat-context.tsx`) — Wraps Vercel AI SDK's `useChat`, passes the serialized file system in the request body, and wires `onToolCall` to `FileSystemContext.handleToolCall`.

### Auth

JWT-based sessions stored in an httpOnly cookie (`auth-token`). `src/lib/auth.ts` handles sign/verify using `jose`. Middleware in `src/middleware.ts` gates routes. Anonymous users can still use the app; their work is tracked via `src/lib/anon-work-tracker.ts` and can be saved after sign-up.

### Database

Prisma + SQLite (`prisma/dev.db`). Two models: `User` (email/password) and `Project` (stores serialized messages and file system data as JSON strings in `messages` and `data` columns).

### Mock provider

When `ANTHROPIC_API_KEY` is absent, `getLanguageModel()` in `src/lib/provider.ts` returns a `MockLanguageModel` that generates static counter/form/card components without hitting the API. The real model is `claude-haiku-4-5`.

### Testing

Vitest + jsdom + React Testing Library. Tests live alongside source in `__tests__` directories.
