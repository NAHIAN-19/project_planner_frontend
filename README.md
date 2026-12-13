# Project Planner frontend

Next.js client for the [project_planner](https://github.com/NAHIAN-19/project_planner) Django API: projects, tasks, comments, completion requests, invitations, notifications (with live WebSocket updates), profile, billing and an admin area.

## Stack

- **Next.js 16** (App Router, `src/`, `proxy.ts`) and **React 19**
- **TanStack Query v5** for server state: one query factory per resource in `src/lib/queries.ts`, so hover prefetches and pages share cache entries
- **shadcn/ui** (new-york, neutral) on Radix, **Tailwind CSS v4**, **lucide-react**, **sonner** toasts, **next-themes** (light, dark, system)
- **motion** for page fades, staggered lists and expanding sections, with one easing curve and three durations (`src/components/app/motion.tsx`); reduced-motion is respected

## Getting started

```bash
cp .env.example .env.local   # point BACKEND_URL at the Django API
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Where it's used | Default |
| --- | --- | --- |
| `BACKEND_URL` | Server only. Base URL of the Django API. | `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_WS_URL` | Browser. Django Channels base URL for live notifications. Read at build time. | `ws://127.0.0.1:8000` |

On the Django side, set `FRONTEND_APP_URL` to this app's URL so invitation emails and Stripe redirects land here.

Scripts: `npm run dev`, `npm run build`, `npm start`, `npm run lint`.

## How auth works

The browser never holds a JWT. Next.js acts as a backend-for-frontend:

- `/api/auth/*` route handlers sign in, verify OTPs, reset and change passwords and sign out. They keep the access and refresh tokens in httpOnly, SameSite=Lax cookies.
- `/api/proxy/[...path]` forwards every other call to Django's `/api/v1/<path>/` with the access token. It refreshes the token once on a 401 and blocks the token endpoints.
- `src/proxy.ts` sends signed-out visitors to `/login?next=…` and signed-in ones away from the auth pages.
- The WebSocket gets a short-lived token from `/api/auth/ws-token`.

## Layout

```
src/
  app/
    (auth)/        login, register, verify (OTP), forgot and reset password
    (app)/         dashboard, projects, tasks, notifications, settings, billing, admin
    api/           auth route handlers and the API proxy
    invite/accept  invitation landing page
  components/
    ui/            shadcn components (generated code, lightly adjusted)
    app/           shared building blocks: page header, list rows, form fields, dialogs, states, pagination
    layout/        sidebar shell, user menu, notifications popover
  hooks/           useAction (mutation + toast + invalidation), useListState, live notifications
  lib/             API client, query factories, formatting, server-only session helpers
  services/        one typed module per API area
```

## Performance notes

- Lists debounce search by 300 ms and keep the previous page on screen while the next one loads.
- Hovering a row prefetches its detail; hovering a pagination button prefetches that page.
- The notification bell, sidebar badge and dashboard share one cached unread request.
- Admin tabs mount only when opened, so each tab fetches on first view.
- Mutations update the cache from the response where the API returns the saved object (profile, preferences) instead of refetching.

## Adding shadcn components

`components.json` is set up for the shadcn CLI (`npx shadcn@latest add <component>`). Components land in `src/components/ui`.
