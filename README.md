# DevLaunch

AI-powered SDE career platform to help students discover opportunities, optimize resumes, and improve interview readiness.

Live: [https://devlaunch-two.vercel.app](https://devlaunch-two.vercel.app)

## What It Does

- Curates internships, hackathons, and open-source programs
- Auto-sync scanner for fresh opportunity ingestion
- Deep ATS analysis with keyword coverage, impact/readability signals, strengths, and gap detection
- PDF resume upload and ATS scan against any job description
- Public portfolio and resume builder workflows
- Built-in AI assistant for opportunity and prep queries

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Supabase (Auth + DB)
- Vercel (Production deployment + cron)
- Tailwind CSS + custom UI components

## Core Features

### 1) Opportunity Boards
- Internship board
- Hackathon board
- OSS program board
- Real-source fallback seeds for stability

### 2) Resume + ATS Engine
- Manual resume editor
- PDF upload parsing and scoring
- Deep ATS scoring dimensions:
  - Keyword match
  - Section completeness
  - Action verbs
  - Impact signals
  - Readability
  - Confidence + fit summary

### 3) AI Assistant
- English responses
- Supports:
  - Internship/hackathon/OSS guidance
  - ATS and resume questions
  - SDE prep prompts

## Local Setup

```bash
npm install
npm run dev
```

App runs at: `http://localhost:3000`

## Environment Variables

Copy `.env.example` to `.env.local` and set required keys.

Minimum required for full functionality:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- Stripe keys (optional if billing routes are used)

## Build

```bash
npm run build
```

## Founder

Built by **Shivam Pal** for students targeting SDE internships and jobs.
