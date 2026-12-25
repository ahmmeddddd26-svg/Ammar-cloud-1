# Ammar Cloud — Android / GitHub starter

This repository is a **cloud-first Android app starter**. It does not require your Windows PC or `server.ps1` to stay running. The mobile client uses Supabase Auth + private Supabase Storage.

## Included
- Arabic/English responsive interface
- Email/password registration and login
- Private per-user cloud storage
- Folder creation, upload, listing, download links and delete
- Capacitor Android wrapper configuration
- Supabase SQL policies and GitHub Actions workflow

## Important migration note
The uploaded Ammar Cloud v35 source is a Windows PowerShell file-server application. Its local disk browsing, existing account/session database, FFmpeg intro/credits detection, thumbnail generation, player/miniplayer and Windows file operations cannot run on a phone or be moved to a cloud host just by wrapping the old HTML. This repository is a new cloud-backed foundation, not a feature-for-feature port of v35. The existing v35 files are retained separately in the source ZIP supplied by the user.

## 1. Create a Supabase project
1. Create a project at https://supabase.com.
2. Open **SQL Editor**, run `supabase/schema.sql`.
3. In **Project Settings → API**, copy the Project URL and anon/publishable key.
4. Copy `config.example.js` to `config.js` and paste those values. Never put a `service_role` key in this app.
5. In Supabase Auth settings, configure email confirmation and allowed redirect URLs as appropriate.

## 2. Run in browser
Requires Node.js 20 or newer.

```bash
npm install
npm run start
```

## 3. Build Android APK locally

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio, build via **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## 4. GitHub Actions
Push this repository to GitHub. Add repository secrets:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

The workflow builds the web bundle and Android debug APK. Download the APK from the workflow run's Artifacts section.

## Storage notes
The SQL sets a 500 MiB per-object limit. Adjust the bucket limit and Supabase plan based on your needs. Supabase free-tier quotas and bandwidth/storage limits may change. A user can access only objects under their own auth user ID according to the included policies.
