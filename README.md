# Life Collections

A full-stack web app for tracking the things you collect through life — memorable places you've been to, flights you've taken, and anything else worth keeping count of.

**Live demo:** https://life-collections.vercel.app

---

## Overview

Most trackers lock you into fixed categories. Life Collections instead lets you **define your own collections and fields**, then auto-generates the entire experience — entry forms, data tables, statistics, and maps — from that schema.

## Features

- **Dynamic, user-defined schemas** — create collections with custom fields (text, number, date, select, rating, location). Forms, tables, and stats render automatically from the schema.
- **Nested groups** — organize collections into a collapsible tree up to three levels deep.
- **Checklist mode & progress tracking** — switch a collection into checklist mode, define targets, and track completion.
- **Interactive map** — location-tagged entries are plotted on a Leaflet map, with filtering by group and place search powered by the Google Places API.
- **Cover images** — upload a cover image per collection; images are stored in S3 and automatically optimized to WebP.
- **Multi-provider auth** — sign in with Google or GitHub, with per-user data isolation throughout.
- **Aggregate statistics** — automatic distributions, totals, averages, and date ranges per collection.

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js (App Router), TypeScript, React, Tailwind CSS, React Leaflet |
| **Backend** | PostgreSQL (Neon), Prisma ORM, Next.js Server Actions |
| **Auth** | Auth.js (NextAuth) with Google & GitHub OAuth via the Prisma adapter |
| **Cloud** | AWS S3 (presigned uploads), AWS Lambda + sharp (image optimization), Google Places API |
| **Deployment** | Vercel with Git-based CI/CD |

## Architecture Highlights

- **JSONB-based dynamic schema** — user-defined fields are stored in a PostgreSQL `JSONB` column instead of one table per collection type, keeping the data model flexible while remaining queryable.
- **Type-safe Server Actions** — mutations run through Next.js Server Actions rather than a separate REST layer, with ownership validation enforced on every call.
- **Event-driven image pipeline** — uploads go directly from the browser to S3 via presigned URLs; an S3 `ObjectCreated` event triggers a Lambda function that compresses the image to WebP and writes it to a separate prefix, so the function never re-triggers itself.
- **Nested group tree** — groups use a self-referential adjacency-list model with server-side depth and cycle validation.
- **Multi-tenant isolation** — every read and write is scoped to the authenticated user.


## Getting Started

### Prerequisites

- Node.js 20+
- A PostgreSQL database (e.g. a free [Neon](https://neon.tech) project)
- Google & GitHub OAuth apps, a Google Maps **Places API (New)** key, and an AWS S3 bucket + IAM credentials

### Setup

```bash
git clone https://github.com/MqLei423/life-collections.git
cd life-collections
npm install
```

Create a `.env` file (see below), then push the schema and start the dev server:

```bash
npx prisma db push
npx prisma generate
npm run dev
```

The app runs at http://localhost:3000.

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon) |
| `AUTH_SECRET` | Auth.js session secret (`openssl rand -base64 33`) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth credentials |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | GitHub OAuth credentials |
| `GOOGLE_MAPS_API_KEY` | Google Places API key (server-side only) |
| `S3_REGION` | AWS region of the S3 bucket |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | IAM credentials with `s3:PutObject` |
| `S3_BUCKET_NAME` | S3 bucket for cover images |

## Image Optimization Lambda

Cover-image optimization runs as a standalone AWS Lambda function, triggered by S3 `ObjectCreated` events on the `uploads/` prefix. It uses **sharp** to resize and convert images to WebP, then writes the result to the `optimized/` prefix (a separate prefix to avoid recursive invocation). The function assumes a least-privilege IAM role with `s3:GetObject` and `s3:PutObject` on the bucket.

## Deployment

Deployed on **Vercel** with Git-based CI/CD — every push triggers a build, with preview deployments for branches and automatic promotion to production on the main branch. OAuth redirect URIs and AWS credentials are configured per environment.
