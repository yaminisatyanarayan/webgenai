# WebGenAI v3.0 - Professional User Journey & Routing

A complete restructure of the WebGenAI frontend with professional user flow, React Router v6, and modern page architecture.

## 🚀 New User Journey

```
🌐 Opens App
      ↓
🏠 Landing Page  →  clicks Get Started
      ↓
🔐 Auth Page     →  clicks Continue with Google
      ↓
📊 Dashboard     →  clicks New Project
      ↓
🎨 Template Page →  picks template or scratch
      ↓
✏️ Editor        →  prompts and builds website
```

## 📄 Page Structure

### 📄 Page 1 — Landing Page (/)

**Route**: `/`
**Component**: `LandingPage.jsx`
**Access**: Public (redirects to `/dashboard` if logged in)

**Features**:
- Beautiful hero section with WebGenAI branding
- Tagline: "Build stunning websites with the power of AI"
- Two CTA buttons: "Get Started Free" and "Sign In"
- 4 feature highlight cards with icons and descriptions
- App screenshot mockup with glassmorphism design
- Animated gradient background with floating blobs
- Footer with branding

**Design**:
- Dark theme (#0a0a0f background)
- Purple to blue gradient hero
- Smooth animations with Framer Motion
- Fully responsive layout

---

### 📄 Page 2 — Auth Page (/auth)

**Route**: `/auth`
**Component**: `AuthPage.jsx`  
**Access**: Public (redirects to `/dashboard` if logged in)

**Features**:
- Clean centered card design with glassmorphism
- Two tabs: "Sign In" and "Register"
- Google OAuth button with official Google colors
- Security message: "We use Google to securely authenticate you"
- Animated floating gradient blob background
- Tab toggle text between sign in/register
- Back to Home link

**Design**:
- Animated background with moving gradient blobs
- Clean card with backdrop blur
- Smooth tab transitions
- Google brand colors for auth button

---

### 📄 Page 3 — Dashboard (/dashboard)

**Route**: `/dashboard`
**Component**: `DashboardPage.jsx`
**Access**: Protected (requires authentication)

**Features**:
- Top navbar with WebGenAI logo and user menu
- Welcome message with user's first name
- "+ New Project" button prominently displayed
- Project grid with glassmorphism cards showing:
  - Project preview thumbnail
  - Editable project name (click to edit)
  - Last modified date
  - Live site link (if deployed)
  - Version count
  - Open and Delete actions
- Empty state with illustration for new users
- User dropdown menu with logout option

**Design**:
- Professional navbar with gradient background
- Grid layout for project cards
- Hover animations and smooth transitions
- Glassmorphism effects throughout

---

### 📄 Page 4 — New Project / Template Selection (/new-project)

**Route**: `/new-project`
**Component**: `NewProjectPage.jsx`
**Access**: Protected (requires authentication)

**Features**:
- Back button to dashboard
- Two main option cards:
  - **Start from Scratch**: Custom AI generation
  - **Browse Templates**: Pre-built designs
- Template grid with 12 professional templates:
  - Portfolio, SaaS Landing, Restaurant, Blog
  - E-commerce, Agency, Personal Brand, Event Page
  - App Landing, Dashboard UI, Photography, Startup
- Each template card shows:
  - Category badge (Business/Personal/Creative/E-commerce)
  - Colored gradient preview
  - Template name and description
  - Key features list
  - "Use Template" button on hover
- Statistics section showing template count and features

**Design**:
- Template cards with category-specific gradients
- Smooth hover animations
- Loading state for project creation
- Responsive grid layout

---

### 📄 Page 5 — Main Editor (/editor/:projectId)

**Route**: `/editor/:projectId`
**Component**: `EditorPage.jsx`
**Access**: Protected (requires authentication)

**Features**:
- **Top Navbar**:
  - Back arrow to dashboard
  - Editable project name (click to edit)
  - Export button and version badge
- **Left Sidebar**: Version history with timestamps
- **Main Panel**: 
  - Three tabs: Preview, Code, History
  - Live preview with device toggle (desktop/tablet/mobile)
  - Syntax-highlighted code view
  - Version history with diff indicators
- **Bottom Panel**: 
  - Prompt input with placeholder text
  - Suggestion chips for common modifications
  - Image upload button
  - Generate button with loading state
- **Auto-features**:
  - Auto-generation if template selected
  - Auto-save versions to backend
  - Real-time streaming with progress bar
  - Building animation overlay

**Design**:
- Professional editor layout
- Glassmorphism sidebar and panels
- Smooth tab transitions
- Real-time streaming visualization

---

## 🔒 Route Protection

**ProtectedRoute Component**: `components/ProtectedRoute.jsx`

- Redirects to `/auth` if not authenticated
- Shows loading spinner while checking auth status
- Allows access to protected pages only for authenticated users

**Route Logic**:
- `/` → Public (redirects to `/dashboard` if logged in)
- `/auth` → Public (redirects to `/dashboard` if logged in)
- `/dashboard` → Protected
- `/new-project` → Protected  
- `/editor/:projectId` → Protected
- `*` → Redirects to `/` (404 handling)

---

## 📁 New File Structure

```
src/
├── pages/
│   ├── LandingPage.jsx       # Public landing page
│   ├── AuthPage.jsx          # Google OAuth authentication
│   ├── DashboardPage.jsx     # Project management dashboard
│   ├── NewProjectPage.jsx    # Template selection & project creation
│   └── EditorPage.jsx        # Main website editor interface
├── components/
│   ├── ProtectedRoute.jsx    # Route protection wrapper
│   ├── ProjectCard.jsx       # Dashboard project card
│   ├── TemplateCard.jsx      # Template selection card
│   ├── [existing components] # All existing editor components
├── data/
│   └── templates.js          # Template definitions & prompts
├── hooks/
│   └── useAuth.jsx           # JWT authentication hook
├── lib/
│   └── api.js                # Backend API client
├── App.jsx                   # React Router v6 setup
├── main.jsx                  # App entry point
└── index.css                 # Global styles
```

---

## 🎨 Design System

**Color Palette**:
- Background: `#0a0a0f` (Dark charcoal)
- Surface: `#0f0f1a` to `#1a1a2e` (Gradient dark blues)
- Primary: `#6c63ff` (Purple)
- Secondary: `#00d4aa` (Cyan)
- Text: White with opacity variants
- Cards: Glassmorphism with `backdrop-blur-sm`

**Template Gradients**:
- Portfolio: Purple to Pink
- SaaS Landing: Blue to Cyan  
- Restaurant: Orange to Red
- Blog: Green to Teal
- E-commerce: Yellow to Orange
- Agency: Indigo to Purple

**Typography**:
- Headings: Bold with gradient text effects
- Body: Clean sans-serif
- Code: Monospace with syntax highlighting

---

## ⚡ Key Features

**Navigation**:
- React Router v6 with protected routes
- Smooth page transitions with Framer Motion
- Breadcrumb navigation in editor
- Auto-redirects based on auth status

**Authentication**:
- Google OAuth with JWT tokens
- httpOnly cookies for security
- Auto-redirect on login/logout
- Protected route enforcement

**Project Management**:
- Create projects from scratch or templates
- Editable project names (click to edit)
- Auto-save versions to backend
- Project preview thumbnails
- Delete confirmation dialogs

**Template System**:
- 12 professional templates across 4 categories
- Detailed template descriptions and features
- Auto-generation from template prompts
- Category-based color coding

**Editor Experience**:
- Real-time AI streaming with progress
- Version history with timestamps
- Device preview toggle
- Export functionality
- Auto-save after each generation

---

## 🛠️ Technical Implementation

**Router Setup**:
```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/auth" element={<AuthPage />} />
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    <Route path="/new-project" element={<ProtectedRoute><NewProjectPage /></ProtectedRoute>} />
    <Route path="/editor/:projectId" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
  </Routes>
</BrowserRouter>
```

**Protected Routes**:
```jsx
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  return isAuthenticated ? children : <Navigate to="/auth" />;
}
```

**Template Selection**:
```jsx
const handleTemplateSelect = async (template) => {
  const project = await projectsAPI.create({ name: template.name });
  navigate(`/editor/${project.id}`, { 
    state: { template, autoGenerate: true }
  });
};
```

---

## 📱 Responsive Design

**Breakpoints**:
- Mobile: `< 768px`
- Tablet: `768px - 1024px` 
- Desktop: `> 1024px`

**Responsive Features**:
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly buttons
- Optimized navigation
- Responsive typography

---

## 🚀 Performance Optimizations

- Code splitting with React.lazy()
- Image optimization and lazy loading
- Debounced search and filtering
- Efficient re-renders with useCallback
- Optimistic UI updates
- Streaming response handling

---

## 📋 Migration Notes

**From Previous Version**:
- Replaced single-page app with multi-page routing
- Moved from component-based navigation to route-based
- Added professional landing page and auth flow
- Enhanced project management with dashboard
- Improved template selection experience
- Maintained all existing AI generation features

**Breaking Changes**:
- New routing structure requires React Router v6
- Authentication flow moved to dedicated pages
- Project creation flow reorganized
- Component imports may need updates

---

## 🔄 Development Workflow

**Local Development**:
1. Start backend: `cd backend && python -m uvicorn main:app --reload`
2. Start frontend: `cd frontend && npm run dev`
3. Visit: http://localhost:5173

**Build for Production**:
```bash
cd frontend
npm run build
```

**Environment Variables**:
```bash
# frontend/.env.local
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

This new architecture provides a professional, scalable foundation for WebGenAI with clear separation of concerns, intuitive user flow, and modern development practices.