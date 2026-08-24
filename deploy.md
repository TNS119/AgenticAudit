# 🚀 AutoPatch — Deployment Guide

This guide provides step-by-step instructions for deploying **AutoPatch** to production:
- **Backend (Node.js/Express)** ➔ [Render](https://render.com)
- **Frontend (React + Vite)** ➔ [Vercel](https://vercel.com)
- **Database (PostgreSQL + pgvector)** ➔ [Supabase](https://supabase.com)

---

## 🏗️ Production Architecture

```
                       ┌───────────────────────────────┐
                       │ Vercel (Frontend)             │
                       │ React + Vite + Monaco Diff    │
                       └───────────────┬───────────────┘
                                       │ HTTPS API Calls
                                       ▼
                       ┌───────────────────────────────┐
                       │ Render (Backend)              │
                       │ Node.js Express Server        │
                       └───────────────┬───────────────┘
                                       │
            ┌──────────────────────────┼──────────────────────────┐
            ▼                          ▼                          ▼
     Scanner Agent              Verifier Agent             Patcher Agent
 (text-embedding-004)           (OSV.dev API)           (Gemini 2.5 Flash)
            │                          │                          │
            └──────────────────────────┴──────────────────────────┘
                                       │
                                       ▼
                       ┌───────────────────────────────┐
                       │ Supabase (Database)           │
                       │ pgvector + Audits Schema      │
                       └───────────────────────────────┘
```

---

## Step 1: Database Setup (Supabase)

1. Sign up / Log in to [Supabase](https://supabase.com).
2. Create a new project (e.g. `autopatch-prod`).
3. Open the **SQL Editor** in the left sidebar and click **New Query**.
4. Copy and execute the contents of [`supabase/schema.sql`](./supabase/schema.sql):
   - Enables `vector` extension.
   - Creates `audits` and `known_vulnerabilities` tables.
   - Creates the `match_vulnerabilities` vector similarity RPC function.
5. Retrieve your API credentials from **Project Settings ➔ API**:
   - **Project URL** (e.g., `https://xyzproject.supabase.co`)
   - **`anon` public key**
   - **`service_role` secret key** *(Keep this private!)*

---

## Step 2: Backend Deployment (Render)

Render hosts the Node.js/Express API server running the 3 AI agents.

### 1. Push Project to GitHub
Ensure your repository is pushed to GitHub:
```bash
git add .
git commit -m "Prepare AutoPatch for production deployment"
git push origin main
```

### 2. Create Web Service on Render
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** ➔ **Web Service**.
3. Connect your GitHub repository.
4. Configure service settings:
   - **Name**: `autopatch-backend`
   - **Region**: Select your closest region
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/index.js`
   - **Instance Type**: `Free` (or higher)

### 3. Configure Environment Variables on Render
In the Render service dashboard, go to **Environment** ➔ **Add Environment Variable**:

| Key | Value | Description |
|---|---|---|
| `PORT` | `5001` | Server listening port |
| `NODE_ENV` | `production` | Node environment mode |
| `SUPABASE_URL` | `https://your-project.supabase.co` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `your-service-role-secret-key` | Supabase Service Role Secret Key |
| `GEMINI_API_KEY` | `your-gemini-api-key` | Google Gemini API Key |

4. Click **Save Changes**. Render will automatically build and start your service.
5. Copy your live backend URL once deployed (e.g., `https://autopatch-backend.onrender.com`).

---

## Step 3: Frontend Deployment (Vercel)

Vercel hosts the React + Vite frontend with Monaco Diff Editor.

### 1. Import Project on Vercel
1. Log in to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** ➔ **Project**.
3. Import your GitHub repository.

### 2. Configure Project Settings
- **Framework Preset**: `Vite`
- **Root Directory**: Select `frontend` (Click *Edit* next to Root Directory and choose `frontend`).
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### 3. Declare Environment Variables on Vercel
Under **Environment Variables**, add the following keys:

| Key | Value | Description |
|---|---|---|
| `VITE_BACKEND_API_URL` | `https://autopatch-backend.onrender.com` | Your live Render backend URL |
| `VITE_SUPABASE_URL` | `https://your-project.supabase.co` | *(Optional)* Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | `your-anon-public-key` | *(Optional)* Supabase Anon Public Key |

4. Click **Deploy**. Vercel will build and publish your frontend application (e.g., `https://autopatch.vercel.app`).

---

## Step 4: Post-Deployment Verification

1. Open your deployed Vercel frontend URL (e.g. `https://autopatch.vercel.app`).
2. Verify the header status shows **API Connected** (green checkmark).
3. Select a preset (e.g. **Python — SQL Injection (CWE-89)**) and click **Audit & Patch Code**.
4. Confirm:
   - Progress bar cycles through Scanner ➔ Verifier ➔ Patcher agents.
   - Side-by-side Monaco Diff Viewer displays patched secure code.
   - Audit report displays severity badge, CWE/CVE tags, and markdown explanation.
   - Audit is saved in the **History** drawer.

---

## 🛠️ Troubleshooting

- **CORS Error on Frontend**: Ensure `backend/src/index.js` has CORS enabled for all origins (`cors()`).
- **Render Free Tier Cold Start**: Render free web services spin down after 15 minutes of inactivity. First request may take 30-50 seconds to warm up.
- **Gemini API Rate Limits**: Ensure your Gemini API Key has quotas for `gemini-1.5-flash` and `text-embedding-004`.
