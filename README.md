# PulseWorks AI

PulseWorks AI is a React + Vite workspace with an Express, MongoDB, and Socket.IO backend.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB connection string
- Optional: Cloudinary credentials for image uploads
- Optional: OpenRouter API key and model for AI task summaries

## Setup

### 1. Backend

Open PowerShell in the project folder:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `backend/.env` and replace the placeholder values. At minimum, set:

- `MONGO_URI`
- `JWT_SECRET`
- `FRONTEND_URL=http://localhost:5173`

Cloudinary variables are required for image uploads. `OPENAI_API_KEY` and `ROUTER_MODEL` are required for AI task summaries.

### 2. Frontend

Open a second PowerShell window in the project folder:

```powershell
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Available scripts

Frontend (project root):

- `npm run dev` — start Vite
- `npm run build` — create a production build
- `npm run lint` — run Oxlint
- `npm run preview` — preview the production build

Backend (`backend` folder):

- `npm run dev` — start the API with Nodemon
- `npm start` — start the API with Node

## Security

- Never share or commit `.env` files.
- `.env.example` contains placeholders only.
- Do not place API keys, database passwords, or JWT secrets in frontend files.
