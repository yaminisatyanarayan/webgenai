# WebGenAI v2.0 - JWT Authentication & Backend

A modern AI-powered website generator with JWT authentication, Google OAuth, and SQLite database.

## 🚀 Features

- **JWT Authentication** - Secure token-based auth with httpOnly cookies
- **Google OAuth Login** - Direct Google OAuth2 integration (no Firebase)
- **SQLite Database** - Zero-setup file-based database with SQLAlchemy ORM
- **Project Management** - Create, save, and manage AI-generated websites
- **Version Control** - Track all generations with full history
- **Auto-save** - Automatic saving to database after each generation
- **AI Generation** - Powered by Groq API with streaming responses
- **Prompt Enhancement** - AI-powered prompt optimization
- **Image Analysis** - Convert designs to website prompts
- **Export Options** - Download as HTML or ZIP files

## 🏗️ Architecture

### Backend (FastAPI + SQLite)
```
backend/
├── main.py              # FastAPI app with all routes
├── database.py          # SQLAlchemy setup + SQLite connection  
├── models.py            # User, Project, Version models
├── schemas.py           # Pydantic request/response schemas
├── auth.py              # JWT creation, validation, Google OAuth
├── dependencies.py      # Authentication dependencies
├── routes/              # API route handlers
│   ├── auth.py         # Google OAuth + JWT endpoints
│   ├── projects.py     # Project CRUD operations
│   ├── versions.py     # Version management
│   ├── generate.py     # AI website generation
│   ├── enhance.py      # Prompt enhancement
│   ├── image.py        # Image analysis
│   └── deploy.py       # Deployment to Vercel
├── webgenai.db         # SQLite database (auto-created)
├── requirements.txt    # Python dependencies
└── .env                # Environment variables
```

### Frontend (React + Vite)
```
frontend/src/
├── hooks/
│   └── useAuth.js      # JWT authentication hook
├── lib/
│   └── api.js          # Backend API client
├── components/
│   ├── AuthButton.jsx  # Google OAuth login component
│   ├── NewProjectDashboard.jsx  # Project management UI
│   └── NewTopBar.jsx   # Updated navigation bar
├── NewApp.jsx          # Main application with JWT auth
└── main.jsx            # App entry point
```

## 🔧 Setup Instructions

### 1. Backend Setup

1. **Install Python dependencies:**
```bash
cd backend
pip install fastapi uvicorn sqlalchemy "python-jose[cryptography]" "passlib[bcrypt]" python-multipart httpx authlib itsdangerous python-dotenv groq requests "pydantic[email]"
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Configure environment variables in `.env`:**
```bash
# Get Groq API key from https://console.groq.com/keys
GROQ_API_KEY=your_groq_api_key_here

# Get Google OAuth credentials (see instructions below)
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret

# Generate a random JWT secret
JWT_SECRET_KEY=your_random_secret_key_here_make_it_long_and_random

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Optional: Vercel deployment token
VERCEL_TOKEN=your_vercel_token_for_deployment
```

4. **Start the backend server:**
```bash
python -m uvicorn backend.main:app --reload --port 8000
```

### 2. Frontend Setup

1. **Install Node.js dependencies:**
```bash
cd frontend
npm install
```

2. **Create environment file:**
```bash
cp .env.example .env.local
```

3. **Configure environment variables in `.env.local`:**
```bash
# Backend API URL
VITE_API_URL=http://localhost:8000

# Google OAuth Client ID (same as backend)
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

4. **Start the frontend server:**
```bash
npm run dev
```

### 3. Google OAuth Setup

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**

2. **Create or select a project**

3. **Enable Google+ API:**
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it

4. **Create OAuth 2.0 credentials:**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Configure OAuth consent screen if prompted
   - Select "Web application" as application type
   - Add authorized redirect URIs:
     - `http://localhost:8000/api/auth/google/callback`
     - `https://yourdomain.com/api/auth/google/callback` (for production)

5. **Copy credentials:**
   - Copy the Client ID and Client Secret
   - Add them to both backend `.env` and frontend `.env.local`

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email VARCHAR NOT NULL UNIQUE,
    name VARCHAR NOT NULL,
    picture VARCHAR,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Projects Table  
```sql
CREATE TABLE projects (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deployed_url VARCHAR,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Versions Table
```sql
CREATE TABLE versions (
    id INTEGER PRIMARY KEY,
    project_id INTEGER NOT NULL,
    prompt TEXT NOT NULL,
    code TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    line_count INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

## 🔐 Security Features

- **JWT stored in httpOnly cookies** - Prevents XSS attacks
- **CORS with credentials** - Secure cross-origin requests
- **SQLAlchemy ORM** - Prevents SQL injection
- **User-scoped data access** - Users can only access their own projects
- **Secure password handling** - Using bcrypt for any future password features

## 🛠️ API Endpoints

### Authentication
- `GET /api/auth/google` - Redirect to Google OAuth
- `GET /api/auth/google/callback` - Handle OAuth callback
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/logout` - Logout and clear cookie

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project  
- `GET /api/projects/{id}` - Get project with versions
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Versions
- `GET /api/projects/{id}/versions` - Get project versions
- `POST /api/projects/{id}/versions` - Create new version
- `GET /api/projects/{id}/versions/{version_id}` - Get specific version

### AI Generation
- `POST /api/generate` - Generate website (SSE stream)
- `POST /api/enhance-prompt` - Enhance user prompt
- `POST /api/generate-from-image` - Generate from image analysis

### Deployment
- `POST /api/deploy` - Deploy to Vercel

## 🚀 Production Deployment

1. **Update environment variables:**
   - Set `FRONTEND_URL` to your production domain
   - Update Google OAuth redirect URIs
   - Use a strong `JWT_SECRET_KEY`
   - Set `secure=True` for cookies in production

2. **Database migration:**
   - SQLite works for small to medium apps
   - For production scale, consider PostgreSQL
   - Update `DATABASE_URL` in `database.py`

3. **Deploy backend:**
   - Use services like Railway, Render, or AWS
   - Ensure environment variables are configured

4. **Deploy frontend:**
   - Build with `npm run build`
   - Deploy to Vercel, Netlify, or similar
   - Update `VITE_API_URL` to your backend URL

## 🔄 Migration from Firebase

The old Firebase version is preserved in:
- `App.jsx` (original)
- `components/GoogleSignIn.jsx` (Firebase version)
- `components/ProjectDashboard.jsx` (Firebase version)

To switch back to Firebase (if needed):
- Update `main.jsx` to import `App` instead of `NewApp`
- Restore Firebase environment variables
- Install Firebase SDK: `npm install firebase`

## 🐛 Troubleshooting

### Backend Issues
- **Database errors**: Check if `webgenai.db` has correct permissions
- **OAuth errors**: Verify Google Cloud Console configuration
- **JWT errors**: Ensure `JWT_SECRET_KEY` is set and consistent

### Frontend Issues  
- **Auth not working**: Check if `VITE_API_URL` points to running backend
- **CORS errors**: Verify backend CORS configuration includes frontend URL
- **Cookie issues**: Ensure backend and frontend are on same domain/port for development

### Common Solutions
1. **Clear cookies/storage** if auth seems stuck
2. **Check console logs** for detailed error messages  
3. **Verify environment variables** are correctly set
4. **Restart both servers** after environment changes

## 📝 License

MIT License - feel free to use this for your projects!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes  
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review error logs in browser console and terminal
3. Verify all environment variables are correctly configured
4. Ensure Google OAuth is properly set up