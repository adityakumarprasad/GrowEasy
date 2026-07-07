# GrowEasy AI-Powered CSV Importer

An intelligent CSV-to-CRM lead converter that uses **Google Gemini 2.0 Flash** to automatically map custom, inconsistent CSV layouts into the GrowEasy CRM schema.

Evaluated for the **Software Developer (Intern / Full-Time)** assignment.

---

## ⚡ Key Features

1. **AI-Powered Field Mapping**: Maps unknown columns, translations, abbreviations, or inconsistent headers (e.g. `WhatsApp` to `mobile_without_country_code`, or `Status` to `crm_status`) semantically.
2. **Batch Processing with Backoff**: Batches records in chunks of 20 and processes them with a sequential pipeline, incorporating exponential backoff retry logic to safeguard against rate limiting.
3. **Obsidian Glass Design System**: A premium dark-themed UI built purely with vanilla CSS variables and custom animations.
4. **Client-side Fast Parsing**: Parses CSV files on the fly using `PapaParse` for instant preview tables.
5. **Table Virtualization**: Implements custom row rendering virtualization for the preview, results, and skipped record tables, maintaining a constant 60 FPS scroll.
6. **Detailed Skip Reason Reporting**: Identifies invalid records (lacking email and mobile) and outlines precise validation skip reasons.
7. **CSV Exporting**: Download successfully extracted CRM records back to a standardized CSV format with one click.

---

## 🏗️ Project Architecture

```
groweasy-csv-importer/
├── frontend/                # Next.js 14+ (App Router)
│   ├── app/                 # Page view routing, layout, and Obsidian CSS
│   ├── components/          # Drag & Drop uploads, virtual tables, and panels
│   ├── hooks/               # useVirtualScroll virtualization logic
│   └── lib/                 # Type interfaces and API fetch client
│
├── backend/                 # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── controllers/     # API request endpoints handlers
│   │   ├── routes/          # Express routing configuration
│   │   ├── services/        # Gemini Flash AI integration & Batching
│   │   └── types/           # CRM schema type specifications
│
└── sample-csvs/             # 4 diverse sample files for system evaluation
```

---

## 🚀 Setup & Local Execution

### Prerequisites
- Node.js 20+
- A Google Gemini API key ([Get a free key here](https://aistudio.google.com/apikey))

### 1. Setup and Start Backend
```bash
cd backend
cp .env.example .env
# Edit .env and supply your GEMINI_API_KEY

npm install
npm run build
npm start # runs on http://localhost:3001
```
For local developer auto-refresh:
```bash
npm run dev
```

### 2. Setup and Start Frontend
```bash
cd ../frontend
npm install
npm run build
npm start # runs on http://localhost:3000
```
For local developer auto-refresh:
```bash
npm run dev
```

---

## 🔌 API Documentation

| Method | Endpoint | Payload | Response |
|---|---|---|---|
| **POST** | `/api/import/upload` | Multipart Form: `file` (CSV, max 10MB) | Returns parsed CSV records and detected column keys. |
| **POST** | `/api/import/process` | `{ records: Object[], columns: string[] }` | Runs batch mapping on AI and returns parsed records, skipped records, and stats. |
| **GET** | `/api/health` | None | Service heartbeat monitor. |

---

## 🧠 AI Mapping Configuration
- **Model**: `gemini-2.0-flash`
- **Temperature**: `0.1` (low temperature yields deterministic, accurate mappings)
- **Batch Size**: `20 records`
- **Rate Limit Safety**: Exponential backoff retry logic (attempts 3 times with 2s, 4s, 8s delays)

---

## 📋 Evaluation Samples
Sample CSVs are placed under the `sample-csvs/` folder:
1. `facebook_leads.csv` — Raw Facebook Lead Ad exports (e.g. `full_name`, `phone_number`).
2. `real_estate_leads.csv` — Messy multi-contact real estate data (multiple emails, budgets, and text statuses).
3. `google_leads.csv` — Google Search Ads conversion structure.
4. `minimal_leads.csv` — Manual spreadsheet containing name, phone, and remarks.
