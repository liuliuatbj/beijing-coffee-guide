# CloudBase deployment

This project can run on CloudBase CloudRun as one Node service. The service serves the Vite build from `dist` and keeps the existing API under `/api`.

## Required environment variables

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Use the same values that are currently configured in Vercel.

## CloudBase console settings

- Product: CloudBase CloudRun
- Source: GitHub repository `liuliuatbj/beijing-coffee-guide`
- Build method: Dockerfile
- Dockerfile path: `Dockerfile`
- Port: `3001`
- Health check path: `/api/health`

After deployment, verify:

- `/` loads the React app.
- `/api/health` returns `{"status":"ok", ...}`.
- `/api/shops?limit=1` returns data from Supabase.
