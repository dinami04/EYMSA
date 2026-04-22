# EYMSA - Fichas Técnicas

## Overview

Full-stack web application for EYMSA (Electrónica y Medicina SA), a Mexican medical equipment company. The app digitizes the management of "fichas técnicas" (technical sheets) for high-tech medical equipment installations in the specialties of molecular diagnostic imaging and radiotherapy.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 + shadcn/ui (artifacts/eymsa)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (admin & engineer roles)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## User Roles

- **Administrador**: Can see all fichas from all engineers. Can manage users and toggle roles.
- **Ingeniero**: Can only see and manage their own fichas.

## Ficha Técnica Structure

Matches the original EYMSA Excel format with sections:
1. Información del Cliente (SERIE, CLIENTE, DIRECCIÓN, CIUDAD, ESTADO, No. CLIENTE, No. PROYECTO, No. CONTRATO)
2. Información del Equipo (EQUIPO, MODELO, MARCA, UBICACIÓN, ADMIN, TIPO)
3. Características Técnicas (MESA, GENERADOR, TUBO DE RAYOS X subsections)
4. Condiciones Ambientales
5. Equipos o Accesorios Adicionales
6. Fechas (Término de Instalación, Fin de Garantía)
7. Fotos del Equipo (base64 stored)
8. Cronograma de Mantenimientos (12-month grid)
9. Bitácora de Servicio (service log entries)

## Database Tables

- `users` — App user profiles (linked to Clerk)
- `fichas_tecnicas` — Technical sheet records
- `ficha_photos` — Photos attached to fichas (base64 stored)
- `mantenimientos` — Maintenance schedule records
- `bitacora` — Service log entries

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Routes (Frontend)

- `/` — Landing page (unauthenticated) or redirect to /dashboard (authenticated)
- `/sign-in` — Clerk sign-in (branded in Spanish)
- `/sign-up` — Clerk sign-up (branded in Spanish)
- `/dashboard` — Stats overview + recent fichas
- `/fichas` — List all fichas with search/filter
- `/fichas/new` — Create new ficha (multi-section form)
- `/fichas/:id` — View ficha details (all sections)
- `/fichas/:id/edit` — Edit existing ficha
- `/fichas/:id/mantenimiento` — 12-month maintenance grid
- `/fichas/:id/bitacora` — Service log management
- `/users` — User management (admin only)

## API Routes (Backend)

- `GET/POST /api/fichas` — List and create fichas
- `GET/PATCH/DELETE /api/fichas/:id` — Get, update, delete fichas
- `POST/DELETE /api/fichas/:id/photos` — Photo management
- `GET/POST /api/fichas/:id/mantenimientos` — Maintenance records
- `GET/POST/DELETE /api/fichas/:id/bitacora` — Service log
- `GET/POST /api/users` — User management
- `GET /api/users/me` — Current user profile
- `PATCH /api/users/:userId/role` — Update user role (admin only)
- `GET /api/stats/dashboard` — Dashboard statistics
- `GET /api/stats/recent` — Recent fichas
