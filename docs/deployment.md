# Deployment Guide

## Architecture Overview

- **Web Frontend + API**: Next.js 14 (App Router), deployed on Vercel
- **Database**: MySQL (PlanetScale, Railway, or similar)
- **Cache**: Redis (Upstash or managed Redis)
- **Data Collector**: Standalone Node.js service (Railway, Fly.io, or VPS)

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MySQL connection string | `mysql://user:pass@host:3306/db` |
| `REDIS_URL` | Redis connection string | `redis://user:pass@host:6379` |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app | `https://your-domain.com` |

## Deploying to Vercel

1. Connect your GitHub repository to Vercel
2. Set the root directory to `/` (monorepo root)
3. Configure the build command: `npx prisma generate && next build`
4. Add environment variables in Vercel dashboard
5. Deploy

### Prisma Migrations

Run migrations manually after deploy:

```bash
npx prisma migrate deploy
```

Or use Prisma Migrate in CI/CD pipeline.

## Deploying the Collector

### Option 1: Railway / Fly.io

1. Set the deploy directory to `collector/`
2. Add environment variables (`REDIS_URL`, `DATABASE_URL`, `COLLECTION_SCHEDULE`)
3. Deploy with the provided `Dockerfile`

### Option 2: VPS with Docker

```bash
cd collector
docker build -t ai-collector .
docker run -d \
  -e REDIS_URL=redis://... \
  -e DATABASE_URL=mysql://... \
  ai-collector
```

## Seed Data

To populate the database with sample data:

```bash
pnpm db:seed
```

This creates sample platforms (OpenAI, Anthropic, Google, Meta, etc.) and models.
