# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (with Turbopack)
npm run dev

# Build
npm run build

# Lint
npm run lint

# Tests
npm test

# Run a single test file
npx vitest src/components/chat/__tests__/ChatInterface.test.tsx

# Reset database
npm run db:reset
```

## Environment

Copy `.env` and set `ANTHROPIC_API_KEY`. Without it, the app runs with a mock provider that returns static code (useful for development without API costs).

## Architecture

**UIGen** is an AI-powered React component generator. Users describe components in a chat interface; Claude generates/edits files in a virtual file system that renders a live preview.

### Key data flow

1. User sends a message → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. The route streams a response from Claude (Vercel AI SDK `streamText`) with two tools:
   - `str_replace_editor` — view/create/edit files in the VFS
   - `file_manager` — rename/delete files in the VFS
3. On stream finish, if the user is authenticated and has a `projectId`, messages + VFS state are serialized and saved to the SQLite DB (`Project.messages`, `Project.data`)
4. The client renders generated files in `PreviewFrame` (live preview) and `CodeEditor` (Monaco editor)

### Virtual File System (`src/lib/file-system.ts`)

`VirtualFileSystem` is an in-memory tree — no files are written to disk. It serializes to/from plain JSON for DB persistence and network transport. The same VFS instance is reconstructed on every API request from the `files` payload sent by the client.

### Auth (`src/lib/auth.ts`, `src/middleware.ts`)

JWT-based sessions. Middleware protects `/api/projects` and `/api/filesystem`. Anonymous users can generate components but cannot persist projects. The `use-auth` hook (`src/hooks/use-auth.ts`) manages client-side auth state.

### Database (`prisma/schema.prisma`)

SQLite via Prisma. Two models:
- `User` — email/password accounts
- `Project` — stores serialized chat `messages` (JSON string) and `data` (serialized VFS JSON string), optionally linked to a user

Prisma client is generated into `src/generated/prisma/`.

### AI tools (`src/lib/tools/`)

- `str-replace.ts` — builds the `str_replace_editor` tool: view, create, str_replace, insert operations on a VFS instance
- `file-manager.ts` — builds the `file_manager` tool: rename, delete operations

The system prompt lives in `src/lib/prompts/generation.tsx`.
