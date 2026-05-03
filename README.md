# Nexus — Full-Stack Web Application

A production-ready full-stack web application featuring real user authentication, RESTful API backend, SQLite database, and a beautiful, responsive frontend.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Vanilla HTML/CSS/JS (served by Express) |
| **Backend** | Node.js + Express |
| **Database** | SQLite (via better-sqlite3) |
| **Auth** | JWT + bcrypt + session tracking |
| **Security** | Helmet, CORS, Rate Limiting |
| **Deployment** | Render.com (free tier) |

---

## 📁 Project Structure

```
nexus-app/
├── backend/
│   ├── db/
│   │   └── database.js        # SQLite setup & schema
│   ├── middleware/
│   │   └── auth.js            # JWT verify middleware
│   ├── routes/
│   │   ├── auth.js            # /api/auth/* endpoints
│   │   └── posts.js           # /api/posts/* endpoints
│   ├── server.js              # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   └── public/
│       └── index.html         # Full SPA (auth + dashboard)
├── render.yaml                # Render deployment config
├── package.json
├── .gitignore
└── README.md
```

---

## ⚡ Local Setup

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/nexus-app.git
cd nexus-app

# Install backend dependencies
cd backend
npm install

# Create your environment file
cp .env.example .env
```

### 2. Configure Environment

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-very-long-random-secret-key-here-minimum-32-chars
FRONTEND_URL=http://localhost:5000
```

> **Generate a strong JWT secret:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### 3. Run the App

```bash
cd backend
npm run dev        # Development (with nodemon auto-reload)
# or
npm start          # Production
```

Open [http://localhost:5000](http://localhost:5000)

---

## 🌐 API Reference

### Auth Endpoints

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | `{ name, email, password }` | Register new user |
| `POST` | `/api/auth/login` | `{ email, password }` | Login, returns JWT |
| `POST` | `/api/auth/logout` | — | Revoke session (requires auth) |
| `GET` | `/api/auth/me` | — | Get current user (requires auth) |

### Posts Endpoints *(all require `Authorization: Bearer <token>` header)*

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `GET` | `/api/posts` | — | Get user's posts |
| `POST` | `/api/posts` | `{ title, content }` | Create post |
| `PUT` | `/api/posts/:id` | `{ title, content }` | Update post |
| `DELETE` | `/api/posts/:id` | — | Delete post |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server status |

---

## 🔒 Security Features

- **Password hashing**: bcrypt with cost factor 12
- **JWT tokens**: 7-day expiry, stored & validated server-side
- **Session revocation**: Tokens stored (hashed) in DB, deletable on logout
- **Rate limiting**: 100 req/15min global; 20 req/15min on auth routes
- **Helmet**: Sets secure HTTP headers
- **CORS**: Configurable allowed origins

---

## 🚀 Deployment to Render (Free)

### Step-by-Step

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/nexus-app.git
   git push -u origin main
   ```

2. **Deploy to Render**
   - Go to [render.com](https://render.com) → New → Web Service
   - Connect your GitHub repo
   - Render auto-detects `render.yaml` and configures everything

3. **Set Environment Variables** in Render dashboard:
   ```
   NODE_ENV=production
   JWT_SECRET=<generate a strong random string>
   ```

4. **Persistent Disk** — The `render.yaml` already configures a 1GB disk at `/backend/data` to persist the SQLite database between deploys.

5. Your app will be live at `https://nexus-app.onrender.com` 🎉

### Alternative: Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

---

## 🗄️ Database Schema

```sql
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,          -- UUID
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,  -- bcrypt hash
  role TEXT DEFAULT 'user',
  created_at DATETIME,
  updated_at DATETIME,
  last_login DATETIME
);

-- Sessions (token tracking + revocation)
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,     -- SHA-256 of JWT
  created_at DATETIME,
  expires_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Posts (sample resource)
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at DATETIME,
  updated_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🧪 Testing the API

```bash
# Health check
curl http://localhost:5000/api/health

# Sign up
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Create post (replace TOKEN)
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Hello World","content":"My first post!"}'
```

---

## 📄 License

MIT — free to use, modify, and deploy.
