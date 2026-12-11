# 🛡️ AgenticAudit — Multi-Agent DevSecOps Audit Pipeline

**AgenticAudit** is an autonomous DevSecOps audit pipeline and vulnerability patcher. It accepts code snippets, analyzes them through a 3-agent AI workflow, performs live vulnerability verification, and generates a side-by-side patch diff along with a detailed security report.

---

## 🌟 Key Features

- 🤖 **3-Agent AI Pipeline**:
  - **Scanner Agent**: Embeds code using `text-embedding-004` and queries Supabase `pgvector` similarity search to match known vulnerability patterns (CWE-89 SQLi, CWE-78 Command Injection, CWE-79 XSS, CWE-22 Path Traversal, etc.).
  - **Verifier Agent**: Queries `api.osv.dev` and CVE registries to confirm real-world exploits and risk severity.
  - **Patcher Agent**: Uses **Gemini 2.5 Flash** to synthesize secure refactored code and produce clear architectural markdown audit explanations.
- ⚡ **Side-by-Side Monaco Diff Editor**: Visualizes original vs. patched code line-by-line with syntax highlighting and copy-to-clipboard functionality.
- 💾 **Supabase Vector Database & History**: Stores audit history and known vulnerability embeddings.
- 🎨 **Modern DevSecOps UI**: Glassmorphic dark UI, severity badges, language selector, and pre-loaded vulnerability sample presets.

---

## 🏗️ Architecture

```
                               ┌───────────────────────────┐
                               │ React + Vite Frontend     │
                               │ (Monaco Diff Editor)      │
                               └─────────────┬─────────────┘
                                             │ POST /api/v1/audit/analyze
                                             ▼
                               ┌───────────────────────────┐
                               │  Express Node.js Backend  │
                               └─────────────┬─────────────┘
                                             │
               ┌─────────────────────────────┼─────────────────────────────┐
               ▼                             ▼                             ▼
   1. Scanner Agent              2. Verifier Agent             3. Patcher Agent
   (text-embedding-004            (OSV.dev REST API             (Gemini 2.5 Flash
    → Supabase pgvector)           CVE Verification)             Refactoring Engine)
               │                             │                             │
               └─────────────────────────────┴─────────────────────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │ Supabase PostgreSQL DB    │
                               │ (pgvector similarity)     │
                               └───────────────────────────┘
```

---

## 📁 Repository Structure

```
AgenticAudit/
├── backend/                  # Node.js + Express API server
│   ├── src/
│   │   ├── config/           # Supabase client setup
│   │   ├── agents/           # Scanner, Verifier, and Patcher agents
│   │   ├── routes/           # Audit & History API endpoints
│   │   ├── seed.js           # Seed script for pgvector vulnerabilities
│   │   └── index.js          # Express app entry point
│   ├── .env.example
│   └── package.json
├── frontend/                 # React + Vite UI
│   ├── src/
│   │   ├── components/       # Header, CodeInput, DiffViewer, AuditReport, HistoryDrawer
│   │   ├── constants/        # Presets (SQLi, Command Injection, XSS, Path Traversal)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── supabase/
│   └── schema.sql            # SQL table schema & match_vulnerabilities pgvector RPC function
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- `npm` (comes with Node.js)
- *(Optional but recommended)* A [Supabase](https://supabase.com) project & [Google Gemini API Key](https://aistudio.google.com/)

---

### Step 1: Database Setup (Supabase)

1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard) and create a new project.
2. Go to **SQL Editor** -> **New Query**.
3. Copy the contents of `supabase/schema.sql` and run it to enable `vector`, create `audits` and `known_vulnerabilities` tables, and define the `match_vulnerabilities` function.

---

### Step 2: Configure Backend Environment

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Fill in your environment credentials in `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   SUPABASE_URL=https://your-supabase-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   GEMINI_API_KEY=your-gemini-api-key
   ```
   *(Note: AgenticAudit includes fallback logic if API keys are missing so you can test immediately!)*

5. *(Optional)* Seed known vulnerability vectors into Supabase:
   ```bash
   npm run seed
   ```

---

### Step 3: Configure Frontend Environment

1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

---

### Step 4: Run the Application

#### Option A: Running Backend & Frontend in separate terminals

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
*Backend will start on `http://localhost:5000`*

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```
*Frontend will start on `http://localhost:3000`*

---

## 🧪 Testing AgenticAudit

1. Open `http://localhost:3000` in your web browser.
2. Click **⚡ Load Sample Vulnerability...** in the top navigation header and choose a preset:
   - **Python — SQL Injection (CWE-89)**
   - **JavaScript — Command Injection (CWE-78)**
   - **Python — Path Traversal (CWE-22)**
   - **React — Cross-Site Scripting (CWE-79)**
3. Click **Audit & Patch Code**.
4. Observe the multi-agent pipeline progress bar as it scans, verifies, and generates the patch.
5. Review the side-by-side Monaco Diff Viewer and read the Markdown audit report below!

---

## 📡 API Endpoints

### `POST /api/v1/audit/analyze`
Submits source code for analysis by the multi-agent pipeline.

**Request Body:**
```json
{
  "language": "python",
  "code": "import os\nos.system('ping -c 1 ' + user_input)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "auditId": "audit_1740000000_abc12",
  "executionTimeMs": 420,
  "summary": {
    "severity": "Critical",
    "vulnerabilityType": "Command Injection",
    "cweId": "CWE-78",
    "cveReference": "CVE-2024-21538"
  },
  "originalCode": "...",
  "patchedCode": "...",
  "explanation": "..."
}
```

### `GET /api/v1/audit/history`
Returns previous audit logs and reports from Supabase / server cache.

---

## 📜 License
MIT License. Created for autonomous DevSecOps software auditing.
