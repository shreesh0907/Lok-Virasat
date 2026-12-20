<div align="center">

# LokVirasat

**Mapping heritage. Preserving stories. Connecting communities.**

<img src="https://img.shields.io/badge/Next.js-111827?style=flat-square&labelColor=1f2937" alt="Next.js"/> <img src="https://img.shields.io/badge/FastAPI-111827?style=flat-square&labelColor=1f2937" alt="FastAPI"/> <img src="https://img.shields.io/badge/PostgreSQL-111827?style=flat-square&labelColor=1f2937" alt="PostgreSQL"/> <img src="https://img.shields.io/badge/Digital_Heritage-111827?style=flat-square&labelColor=1f2937" alt="Digital Heritage"/>

</div>

---

## Project overview

LokVirasat combines a Next.js web application with a FastAPI backend and a PostgreSQL database. The frontend includes map-based discovery and contributor workflows; the backend provides API routes and data services.

## Core areas

- Interactive heritage-site discovery and mapping
- Community-submitted heritage records
- Audio and oral-history workflows
- Condition reporting and documentation
- AI-assisted experiences exposed through API routes
- Backend data storage and geospatial capabilities

Feature availability depends on the configured backend services and environment.

> **Authentication status:** the current login screen uses demo credentials and client-side role state. Backend API routes do not yet enforce server-side authentication or role-based authorization. Treat the current login as a UI prototype only; do not use real personal data or expose this deployment as a production service until server-side authentication and authorization are implemented.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Mapping | Leaflet, React Leaflet, MapLibre |
| Backend | Python, FastAPI |
| Database | PostgreSQL, PostGIS |
| UI and state | Framer Motion, Lucide React, Zustand |

## Repository structure

```text
Lok-Virasat/
├── backend/       # FastAPI service
├── public/        # Static assets
├── src/
│   ├── app/       # Next.js routes and pages
│   └── components/
├── package.json
└── README.md
```

## Getting started

### Frontend

Requirements: Node.js and npm.

```bash
git clone https://github.com/shreesh0907/Lok-Virasat.git
cd Lok-Virasat
npm install
npm run dev
```

The Next.js development server prints its local URL in the terminal.

### Backend

Create and activate a Python virtual environment:

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Copy the example configuration and fill in your own local database and service credentials:

```bash
cp .env.example .env
```

On Windows, copy `.env.example` to `.env` manually. The PostgreSQL database must have the PostGIS extension enabled. Cloudinary credentials are required for image uploads; the Gemini API key is optional unless you use the AI assistant.

Then start the API:

```bash
uvicorn main:app --reload
```

The API runs on port 8000 by default. Keep `.env` local and never commit actual credentials.

## Development commands

Run from the repository root:

- `npm run dev` — start the frontend
- `npm run build` — create a production build
- `npm run lint` — run ESLint

## Configuration and data

- Do not commit credentials, private API keys or production database URLs.
- Keep local database files and runtime artifacts out of source control.
- Configure backend services before relying on features that call external APIs.

---

Built to explore community-led digital preservation of local heritage.

