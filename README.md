# 🎓 College Help Desk Chatbot (AI-Powered)

A professional, AI-powered college help desk chatbot that answers student queries related to admissions, departments, placements, hostels, fees, library, and events.
Built using **FastAPI** for the backend and a **modern web-based UI** for the frontend, with secure AI integration.

---

## 🚀 Features

- 💬 Interactive chatbot UI (modern & professional)
- ⚡ FastAPI-based backend (REST API)
- 🧠 Hybrid chatbot:
  - Rule-based responses from college data
  - AI fallback for unanswered questions
- 🔐 Secure API key handling using environment variables
- 🌐 Frontend–backend integration
- 📦 Easy to extend with databases, PDFs, or voice support

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Python
- FastAPI
- Uvicorn
- Requests
- python-dotenv

### AI
- LLM-based API (Groq / OpenAI compatible)

---

## 📁 Project Structure

```
college-helpdesk-chatbot/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── college_data.json    # College information database
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables (API keys)
├── frontend/
│   ├── index.html           # Landing page (main entry point)
│   ├── chatbot.html         # Chatbot interface
│   ├── landing.css          # Landing page styles
│   ├── landing.js           # Landing page interactions
│   ├── script.js            # Chatbot functionality
│   └── style.css            # Chatbot styles
├── start-frontend.bat       # Windows batch file to start frontend
├── start-backend.bat        # Windows batch file to start backend
├── index.html               # Root redirect to frontend
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Web browser

### 1. Clone & Setup
```bash
git clone <repository-url>
cd college-helpdesk-chatbot
```

### 2. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 3. Configure API Key (Optional)
Create `.env` file in backend folder:
```
GROQ_API_KEY=your_groq_api_key_here
```
Get API key from: https://console.groq.com/keys

### 4. Start Servers

#### Option A: Using Batch Files (Windows)
```bash
# Start Frontend (Landing Page)
start-frontend.bat

# Start Backend (in another terminal)
start-backend.bat
```

#### Option B: Manual Start
```bash
# Terminal 1: Start Frontend Server
cd frontend
python -m http.server 3000

# Terminal 2: Start Backend Server
cd backend
python main.py
```

### 5. Access Application

- **🏠 Landing Page:** http://localhost:3000
- **💬 Chatbot:** http://localhost:3000/chatbot.html
- **🔧 Backend API:** http://127.0.0.1:8001

---

## 🎯 How to Use

1. **Visit the Landing Page** - Browse college information and features
2. **Click "Chat with AI Assistant"** - Access the chatbot interface
3. **Ask Questions** - Use natural language to ask about:
   - Admissions & eligibility
   - Course information
   - Placement statistics
   - Hostel facilities
   - Fee structure
   - Scholarships
   - Events & activities

---

## 🔧 API Endpoints

### Chat Endpoint
```
POST http://127.0.0.1:8001/chat
Content-Type: application/json

{
  "message": "What is the admission process?",
  "session_id": "optional-session-id"
}
```

### Test Endpoints
- `GET /status` - Server health check
- `GET /test/placements` - Test placements endpoint
- `GET /direct/placements` - Direct data access

---

## 🛠️ Development

### Adding New College Data
Edit `backend/college_data.json` to add more information.

### Customizing UI
- Landing page: `frontend/index.html` + `landing.css` + `landing.js`
- Chatbot: `frontend/chatbot.html` + `style.css` + `script.js`

### Extending Backend
- Add new endpoints in `backend/main.py`
- Implement new query handlers
- Add database integration

---

## 📝 Notes

- The chatbot works with or without AI API key (uses fallback responses)
- Frontend runs on port 3000, backend on port 8001
- All responses are based on official college data
- Mobile-responsive design included

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Made with ❤️ for Vardhaman College of Engineering**

## 📁 Project Structure

