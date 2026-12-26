This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
# Official Website & Archive — Mufti Muhammad Sanaullah Khan Sanaul Quadri

## Getting Started
Official multilingual Islamic scholarly website, digital Fatwa archive, CMS Admin Panel, and Progressive Web App (PWA) for **Mufti Muhammad Sanaullah Khan Sanaul Quadri** (*Mufti-Azam-e-Bihar*), Sitamarhi, Bihar.

First, run the development server:
## Technology Stack

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + Editorial Design System (`#F9F7F2` ivory, `#133827` forest green, `#1C1F1D` charcoal)
- **Database**: PostgreSQL 18 (`mufti_azam_bihar`)
- **ORM & Migrations**: Drizzle ORM + `drizzle-kit` SQL migrations (`drizzle/`)
- **Rich Text Editor**: TipTap with RTL/LTR support (Urdu, Arabic, English, Hindi)
- **Validation & Security**: Zod, `bcryptjs`, `sanitize-html`, HTTP-only DB-backed admin sessions, rate limiting
- **PWA**: Web App Manifest (`src/app/manifest.ts`), Service Worker (`public/sw.js`), Offline fallback (`/offline`), custom PNG icons

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
## Multilingual & RTL Support

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.
- **English** (`/en/...`) — LTR (`Cormorant Garamond` + `Source Sans 3`)
- **Urdu** (`/ur/...`) — RTL (`Noto Nastaliq Urdu` + `Noto Naskh Arabic`)
- **Hindi** (`/hi/...`) — LTR (`Noto Serif Devanagari` + `Noto Sans Devanagari`)

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.
## Local PostgreSQL & pgAdmin 4 Connection

## Learn More
- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `mufti_azam_bihar`
- **Username**: `postgres`
- **Environment**: Configure `.env` from `.env.example`

To learn more about Next.js, take a look at the following resources:
## Setup & Commands

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
```bash
# Install dependencies
npm install

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
# Generate and apply database migrations
npm run db:generate
npm run db:migrate

## Deploy on Vercel
# Seed verified scholar data and initial admin user
npm run db:seed

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.
# Start development server
npm run dev

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# Build and start production server
npm run build
npm run start
```

## Admin CMS Portal

- **URL**: `/admin` (`/admin/login`)
- **Initial Admin Credentials**: Configured via `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` in `.env` (never committed).
- **Capabilities**: Full CRUD, Draft/Publish/Unpublish, Featured content, Publication date, TipTap multilingual editor (EN/UR/HI/Arabic), file uploads (photos, PDFs, scanned documents, books, audio lectures), Media Library, SEO Management, and Contact Inquiries inbox.
