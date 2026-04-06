# DentalWells Script Generator v5

Complete system with Paddle checkout, plan-gated features, training mode, and PDF export.

## Features by plan

| Feature | Starter ($20) | Pro ($30) | Unlimited ($40) |
|---------|:---:|:---:|:---:|
| Scripts per month | 30 | 80 | 200 |
| All procedures | Yes | Yes | Yes |
| Patient profile customization | Yes | Yes | Yes |
| Objection handling | Yes | Yes | Yes |
| Script history | Yes | Yes | Yes |
| Script export (download & copy) | No | Yes | Yes |
| Training mode | No | No | Yes |

## Setup

### 1. Supabase
Create project, then run in SQL Editor:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'starter',
  scripts_used INTEGER NOT NULL DEFAULT 0,
  billing_cycle_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE access_codes (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'starter',
  used BOOLEAN NOT NULL DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  used_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Full access users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Full access codes" ON access_codes FOR ALL USING (true) WITH CHECK (true);
```

### 2. Paddle
1. Create 3 subscription products (Starter $20/mo, Pro $30/mo, Unlimited $40/mo)
2. Copy each product's Price ID (starts with `pri_`)
3. Go to Developer Tools > Notifications > New destination
4. URL: `https://YOUR-SITE.vercel.app/api/webhook/paddle`
5. Events: subscription.created, subscription.activated, subscription.updated, transaction.completed

### 3. Resend
Sign up at resend.com, get API key.

### 4. Anthropic
Console.anthropic.com, add $5, get API key.

### 5. GitHub
1. Go to your repository on github.com
2. Delete all existing files (select all → delete → commit)
3. Upload ALL files and folders from this zip
4. Commit changes
5. Vercel will auto-deploy when it detects the new files

### 6. Vercel
Deploy with these env variables:

| Key | Value |
|-----|-------|
| ANTHROPIC_API_KEY | sk-ant-... |
| NEXT_PUBLIC_SUPABASE_URL | https://xxx.supabase.co |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | eyJ... |
| SUPABASE_SERVICE_ROLE_KEY | eyJ... |
| RESEND_API_KEY | re_... |
| ADMIN_EMAIL | dentarywells@gmail.com |
| PADDLE_STARTER_PRICE_ID | pri_... |
| PADDLE_PRO_PRICE_ID | pri_... |
| PADDLE_UNLIMITED_PRICE_ID | pri_... |

### 7. Test
Sign up with dentarywells@gmail.com (admin, no code needed).
