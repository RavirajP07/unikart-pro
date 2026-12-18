# UniKart Pro

Peer-to-peer campus delivery platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, Bcrypt, Nodemailer

## Local Development

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in MONGO_URI, EMAIL_USER, EMAIL_PASS
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment
- **Database:** MongoDB Atlas (free tier)
- **Backend:** Render or Railway (Root Directory: `backend`, Build: `npm install`, Start: `npm start`)
- **Frontend:** Vercel or Netlify (Root Directory: `frontend`, Build: `npm run build`, Output: `dist`, Env: `VITE_API_URL=<your-backend-url>`)
