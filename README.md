# WebGenAI - Professional AI-Powered Website Generator

A cutting-edge full-stack application that generates complete, functional websites from natural language descriptions using AI, featuring real-time streaming, version history, and multi-device previews.

## 🚀 Features

### Core Functionality
- **AI-Powered Generation**: Uses Groq's Llama 3.3 70B model for intelligent website generation
- **Real-Time Streaming**: Live token-by-token streaming with animated build progress
- **Multi-Turn Conversations**: Iteratively refine your website with follow-up prompts
- **Version History**: Track and restore all generated versions with diff indicators
- **Device Preview**: Switch between desktop, tablet, and mobile views instantly
- **Code Export**: Syntax-highlighted code view with copy and download functionality

### User Experience
- **Professional Build Animation**: Rotating status messages and progress visualization
- **Prompt Suggestions**: Quick-access chips for common website modifications
- **Chat History**: Visual conversation thread showing all interactions
- **Dark/Light Mode**: Seamless theme switching with glassmorphism effects
- **Toast Notifications**: Real-time feedback for all actions

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion
- **Backend**: FastAPI (Python) with Server-Sent Events (SSE)
- **AI Model**: Groq API (Llama 3.3 70B Versatile)
- **Styling**: Custom glassmorphism design with smooth animations

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Groq API Key (free tier available at https://console.groq.com)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Website-build
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv

# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
cp ../.env.example .env

# Edit .env and add your Groq API key
# GROQ_API_KEY=your_actual_groq_api_key_here
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in new terminal)
cd frontend

# Install dependencies
npm install
```

## 🚀 Running the Application

### Start Backend Server

```bash
# From backend directory with virtual environment activated
cd backend
source venv/bin/activate  # On macOS/Linux
python main.py
```

The backend will start on http://localhost:8000

### Start Frontend Development Server

```bash
# From frontend directory in a new terminal
cd frontend
npm run dev
```

The frontend will start on http://localhost:5173

## 💡 Usage Guide

1. **Open the Application**: Navigate to http://localhost:5173 in your browser

2. **Generate Your First Website**:
   - Enter a description in the prompt input (e.g., "Create a modern portfolio with hero section")
   - Click "Generate" or press Enter
   - Watch the animated build process with real-time streaming

3. **Refine Your Website**:
   - Use follow-up prompts to modify the current website
   - Example: "Make the navbar sticky and add smooth scroll"
   - Each refinement updates the existing website, not creating a new one

4. **Explore Features**:
   - **Preview Tab**: View your website with device mockup options
   - **Code Tab**: See syntax-highlighted HTML with line numbers
   - **History Tab**: Browse and restore previous versions
   - **Chat Panel**: Review conversation history and click to restore versions

5. **Export Your Work**:
   - Click "Copy" to copy code to clipboard
   - Click "Download" to save as .html file

## 🎨 Example Prompts

### Initial Generation
- "Create a modern SaaS landing page with pricing cards and testimonials"
- "Build a portfolio website with dark theme and smooth animations"
- "Design an e-commerce product page with image gallery and reviews"

### Refinements
- "Add a dark mode toggle in the navbar"
- "Make all buttons have a gradient background"
- "Add smooth scroll animations to all sections"
- "Change the color scheme to blue and purple"
- "Make the layout mobile responsive"

## 🔌 API Endpoints

### Backend API

- `GET /` - Health check endpoint
- `POST /api/generate` - Generate website with SSE streaming
  ```json
  {
    "prompt": "string",
    "conversationHistory": [{"role": "string", "content": "string"}],
    "currentCode": "string (optional)"
  }
  ```

## 🏗️ Project Structure

```
Website-build/
├── backend/
│   ├── main.py              # FastAPI application with SSE
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables (create from .env.example)
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── TopBar.jsx
│   │   │   ├── ChatPanel.jsx
│   │   │   ├── PreviewPanel.jsx
│   │   │   ├── CodePanel.jsx
│   │   │   ├── VersionHistory.jsx
│   │   │   ├── BuildingAnimation.jsx
│   │   │   ├── PromptInput.jsx
│   │   │   └── DeviceToggle.jsx
│   │   ├── App.jsx          # Main application component
│   │   ├── main.jsx         # React entry point
│   │   └── index.css        # Global styles and animations
│   ├── index.html           # HTML template
│   ├── package.json         # Node dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── tailwind.config.js   # Tailwind configuration
│   └── postcss.config.js    # PostCSS configuration
├── .env.example             # Environment template
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## 🚀 Production Deployment

### Frontend Build

```bash
cd frontend
npm run build
```

The production build will be in `frontend/dist/`

### Backend Production Server

For production, use Gunicorn with Uvicorn workers:

```bash
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Environment Variables

- `GROQ_API_KEY`: Your Groq API key (required)

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Ensure both frontend and backend servers are running
   - Check that CORS is properly configured in `main.py`

2. **SSE Streaming Not Working**:
   - Verify your Groq API key is valid
   - Check browser console for streaming errors
   - Ensure proxy is configured in `vite.config.js`

3. **Dependencies Issues**:
   - For httpx compatibility: `pip install httpx==0.27.0`
   - For groq package: `pip install groq==0.11.0`

4. **Port Conflicts**:
   - Frontend: Change port in `vite.config.js`
   - Backend: Change port in `main.py`

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- [Groq](https://groq.com) for providing the AI API
- [FastAPI](https://fastapi.tiangolo.com) for the backend framework
- [React](https://react.dev) and [Vite](https://vitejs.dev) for the frontend
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Framer Motion](https://www.framer.com/motion/) for animations

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review the API documentation at https://console.groq.com/docs