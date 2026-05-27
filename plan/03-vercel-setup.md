# Plan 03 — Vercel Project Setup
> Project: KaledPets | Agent: Infra | Sprint: 0
> Requires: Plan 01 (scaffold + git commit), GitHub repo linked
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Create the Vercel project linked to the GitHub repo, configure environment variables, and verify that a preview deployment builds successfully.

## Context
- KaledPets is a Next.js 16 App Router project
- Multi-tenant: uses wildcard subdomain `*.kaledpets.com` in production
- For now: just get the project on Vercel and env vars configured
- DNS/domain config is a separate step (done when domain is purchased)

---

## Step 1: Push code to GitHub

First, make sure the repo is pushed to GitHub. If not done yet:

```powershell
# Check if remote exists
git remote -v

# If no remote, add it (replace with actual GitHub repo URL)
git remote add origin https://github.com/lgsalinasp/kaledpets.git

# Push
git push -u origin main
```

**Verify**: Go to GitHub and confirm the repo has the latest commits.

---

## Step 2: Install Vercel CLI

```powershell
npm install -g vercel@latest
```

Verify:
```powershell
vercel --version
```

---

## Step 3: Login to Vercel

```powershell
vercel login
```

Choose: **Continue with GitHub** (opens browser).
Complete OAuth flow. Return to terminal.

---

## Step 4: Link/create Vercel project

From `C:\KaledPets`:

```powershell
vercel link
```

**Prompts and answers:**
- "Set up and deploy?" → **Y**
- "Which scope?" → Select your account (lgsalinasp or KaledSoft)
- "Link to existing project?" → **N** (create new)
- "What's your project's name?" → **kaledpets**
- "In which directory is your code located?" → **.** (current directory)
- "Want to modify settings?" → **N**

This creates `.vercel/project.json` — add `.vercel/` to `.gitignore` if not already there.

Check `.gitignore` has:
```
.vercel
```

---

## Step 5: Configure environment variables in Vercel

Add each env var for all three environments (Production, Preview, Development):

```powershell
# DATABASE_URL
vercel env add DATABASE_URL production
# paste the Neon connection string when prompted

vercel env add DATABASE_URL preview
# paste the Neon connection string when prompted

vercel env add DATABASE_URL development
# paste the Neon connection string when prompted

# JWT_SECRET
vercel env add JWT_SECRET production
# paste a strong random secret (min 32 chars) when prompted

vercel env add JWT_SECRET preview
# paste a strong random secret when prompted

vercel env add JWT_SECRET development
# paste a strong random secret when prompted

# NEXT_PUBLIC_APP_URL
vercel env add NEXT_PUBLIC_APP_URL production
# value: https://kaledpets.com

vercel env add NEXT_PUBLIC_APP_URL preview
# value: https://kaledpets.vercel.app

vercel env add NEXT_PUBLIC_APP_URL development
# value: http://localhost:3000
```

**Shortcut**: Use the Vercel dashboard at https://vercel.com → Project Settings → Environment Variables.

---

## Step 6: Pull env vars locally

```powershell
vercel env pull .env.local
```

This creates/updates `.env.local` with the development env vars from Vercel.
Verify the file exists and has the correct values.

---

## Step 7: Deploy preview

```powershell
vercel
```

This triggers a preview deployment. Vercel will:
1. Pull the code
2. Run `npm install`
3. Run `npm run build`
4. Deploy to a preview URL like `kaledpets-xxx.vercel.app`

**Expected**: Build succeeds. Visit the preview URL and see the KaledPets homepage.

---

## Step 8: Verify build logs

In the Vercel dashboard, check the deployment logs:
- No build errors
- No TypeScript errors
- Page `/` shows as Static

---

## Step 9: Configure Next.js for Vercel (next.config.ts)

Check that `next.config.ts` (or `next.config.js`) exists. If Turbopack config needs updating:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Multi-tenant: allow images from any hostname
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.kaledpets.com",
      },
      {
        protocol: "https",
        hostname: "**.vercel.app",
      },
    ],
  },
};

export default nextConfig;
```

---

## Step 10: Commit Vercel config

```powershell
git add next.config.ts .gitignore
git commit -m "feat: configurar Vercel project + next.config

Images: remote patterns para kaledpets.com y vercel.app

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"

git push origin main
```

---

## Step 11: Verify auto-deploy

After pushing, Vercel should automatically start a new deployment.
Check at https://vercel.com/dashboard → KaledPets project → Deployments.

---

## Verification Checklist

- [ ] GitHub repo has latest commits
- [ ] `.vercel/project.json` created
- [ ] `.vercel/` in `.gitignore`
- [ ] All 3 env vars set in Vercel (DATABASE_URL, JWT_SECRET, NEXT_PUBLIC_APP_URL)
- [ ] `vercel env pull` succeeded
- [ ] Preview deployment builds without errors
- [ ] Preview URL loads KaledPets homepage
- [ ] `npm run build` still passes locally

---

## Report to PO

1. Vercel project URL (e.g., `kaledpets.vercel.app`)
2. Preview deployment URL
3. Build result (PASS/FAIL)
4. Env vars configured (list names, not values)
