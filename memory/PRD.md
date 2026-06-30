# PRD — ТА ТИ ШО (Restaurant Website)

## Original problem statement
Premium minimalist multi-page Ukrainian restaurant website for "ТА ТИ ШО" in Bilohorodka (Kyiv region). NO PHOTOGRAPHS — only typography, SVG Ukrainian ornaments, icons, gradients. Ukrainian + European cuisine. Pages: Home/About, Menu, Banquets, Reviews, Contacts, Booking, Admin. Editable menu and bookings via admin panel.

## User personas
- Guest / diner: browses menu, books a table.
- Event host: requests a banquet (wedding, birthday, corporate, etc.).
- Admin (restaurant owner): manages menu (CRUD), reviews incoming bookings.

## Core requirements
- Dark premium aesthetic (black/brown bg, gold/burgundy accents, cream text)
- Fonts: Playfair Display + Montserrat
- Ukrainian SVG ornaments (vyshyvanka), no photos anywhere
- Multi-page React app + FastAPI + MongoDB
- Booking form (table and banquet)
- Admin panel — Emergent Google OAuth, allowlisted by email
- Google Maps embed (iframe, dark-filtered)
- Ukrainian language only (EN deferred)

## Architecture
- Backend (`/app/backend/server.py`): FastAPI + Motor + Pydantic. Routes prefixed `/api`. Models: MenuItem, Booking, Review, User session.
- Auth: Emergent OAuth via `/api/auth/session`, `/api/auth/me`, `/api/auth/logout`. Admin via `ADMIN_EMAILS` env.
- Frontend (React 19 + React Router + Tailwind + shadcn + sonner). Pages under `src/pages/*`, layout in `src/components/SiteLayout.jsx`. SVG ornaments in `src/components/Ornaments.jsx`.

## Implemented (Feb 2026)
- Hero with massive typography + animated mandala SVG, three CTAs (menu / book / banquet)
- About + Features + CTA strip
- Elegant menu (6 categories, 53 seeded items, dotted leaders, gold prices)
- Banquets grid + CTA
- Reviews cards with rating 4.4/5 + 6 seeded reviews
- Contacts page with Google Maps iframe (grayscale/inverted)
- Booking form (table/banquet toggle, validation, success state)
- Login (Emergent Google) + AuthCallback + Admin panel (menu CRUD + bookings status/delete)
- Branded HTML title, meta description, OG tags

## Implemented — Iteration 2
- Unified Logo component (single Playfair font, gold gradient, NO italic mixing) + Trident + DiamondRibbon ornaments
- Navbar/Footer/Hero all use the new Logo; subtle vyshyvanka diamond accents inline
- Resend email integration: every new booking emails OWNER_EMAIL via async non-blocking call
- Admin tab "Відгуки": list/create/delete reviews
- Admin tab "Про нас": edit title + 2 paragraphs; Home reads from /api/content/about
- All tests passing (backend 100%, frontend 100%)

## Backlog
- P1: English translation (i18n)
- P1: Email notification to owner on new booking (Resend integration)
- P1: SEO sitemap.xml + robots.txt + JSON-LD Restaurant schema
- P2: Daily / weekly admin dashboard analytics
- P2: Editable About text + service hours via admin (currently static)
- P2: Reviews management UI in admin (currently read-only public)
- P2: Calendar of upcoming banquets with capacity guard
