# EduSage AI 🎓

**AI-Powered Notes & PYQ Analyzer for College Students**

EduSage AI helps students prepare smarter for exams. Upload your lecture notes and previous year question papers as PDFs, and let Google Gemini AI generate summaries, important exam questions, viva questions, and PYQ trend analysis — all in a clean, modern interface.

---

## Features

- **PDF Upload** — Upload notes and PYQ papers (up to 20MB)
- **Text Extraction** — Automatic text extraction via `pdf-parse`
- **AI Summary** — Student-friendly summaries of uploaded content
- **Exam Questions** — 15 categorized important questions with difficulty levels
- **Viva Prep** — 20 viva questions grouped by difficulty
- **PYQ Analysis** — Topic frequency, patterns, and predicted topics (for PYQ type)
- **Regenerate** — Re-run any individual AI section
- **Search & Filter** — Filter by subject, type, and year
- **Light/Dark Mode** — System-aware with toggle, persisted to localStorage
- **JWT Auth** — Secure register/login with persistent sessions

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React (Vite), Tailwind CSS, Axios   |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB Atlas + Mongoose            |
| Auth       | JWT + bcryptjs                      |
| AI         | Google Gemini 1.5 Flash             |
| PDF        | Multer + pdf-parse                  |

---

## Project Structure

```
edusage/
├── backend/
│   ├── config/         # DB + Gemini setup
│   ├── controllers/    # Auth, Notes, AI logic
│   ├── middleware/     # Auth, error, upload
│   ├── models/         # User, Note schemas
│   ├── routes/         # REST endpoints
│   ├── services/       # PDF, AI, PYQ services
│   ├── uploads/        # PDF storage (gitignored)
│   ├── utils/          # Token generator
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/        # Axios instance
        ├── components/ # Reusable UI components
        ├── context/    # Auth + Theme context
        ├── hooks/      # useNotes
        ├── pages/      # All page components
        ├── routes/     # ProtectedRoute
        └── utils/      # Helpers
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works fine)
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

---

### 1. Clone / Extract the project

```bash
cd edusage
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in `/backend`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/edusage?retryWrites=true&w=majority
JWT_SECRET=change_this_to_a_long_random_string_in_production
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create `.env` in `/frontend`:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## MongoDB Setup

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Under **Database Access** → Add a database user
4. Under **Network Access** → Add IP `0.0.0.0/0` (for dev)
5. Click **Connect** → **Drivers** → Copy the connection string
6. Replace `<password>` in your `MONGO_URI`

---

## Gemini API Setup

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API Key** → Create new key
3. Paste the key as `GEMINI_API_KEY` in backend `.env`
4. Model used: `gemini-1.5-flash` (fast + free tier available)

---

## API Reference

### Auth

| Method | Endpoint              | Auth | Description        |
|--------|-----------------------|------|--------------------|
| POST   | `/api/auth/register`  | No   | Register new user  |
| POST   | `/api/auth/login`     | No   | Login              |
| GET    | `/api/auth/profile`   | Yes  | Get profile        |
| PUT    | `/api/auth/profile`   | Yes  | Update name        |

### Notes

| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| POST   | `/api/notes/upload`   | Yes  | Upload PDF           |
| GET    | `/api/notes`          | Yes  | List notes (filtered)|
| GET    | `/api/notes/stats`    | Yes  | Dashboard stats      |
| GET    | `/api/notes/:id`      | Yes  | Get single note      |
| PUT    | `/api/notes/:id`      | Yes  | Update metadata      |
| DELETE | `/api/notes/:id`      | Yes  | Delete note          |

**Query params for GET `/api/notes`:** `search`, `subject`, `unit`, `year`, `type`

### AI

| Method | Endpoint                  | Auth | Description            |
|--------|---------------------------|------|------------------------|
| POST   | `/api/ai/analyze/:id`     | Yes  | Full AI analysis       |
| POST   | `/api/ai/regenerate/:id`  | Yes  | Regenerate one section |

**Body for regenerate:** `{ "section": "summary" | "importantQuestions" | "vivaQuestions" | "pyqAnalysis" }`

---

## Deployment

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo
2. Import in [vercel.com](https://vercel.com)
3. Set environment variable: `VITE_API_URL=https://your-backend.railway.app`
4. Deploy

### Backend → Railway

1. Push `backend/` to a GitHub repo
2. Create new project on [railway.app](https://railway.app)
3. Connect the repo
4. Add all environment variables from `.env`
5. Set start command: `node server.js`
6. Deploy

### After Deployment

- Update `CLIENT_URL` in backend `.env` to your Vercel URL
- Update `VITE_API_URL` in frontend to your Railway URL

---

## Environment Variables Reference

### Backend `.env`

```
PORT                 # Server port (default: 5000)
MONGO_URI            # MongoDB Atlas connection string
JWT_SECRET           # Strong random string for JWT signing
GEMINI_API_KEY       # Google Gemini API key
NODE_ENV             # development | production
CLIENT_URL           # Frontend URL for CORS
```

### Frontend `.env`

```
VITE_API_URL         # Backend API base URL
```

---

## Notes & Limitations

- PDFs must have selectable text (scanned images won't extract well)
- Gemini analysis works best on PDFs with 200–15,000 words of content
- The free Gemini tier has rate limits; add error handling for heavy use
- Uploaded PDFs are stored on the server filesystem — use S3/Cloudinary for production at scale

---

## License

MIT — free to use, modify, and deploy for personal or educational purposes.
