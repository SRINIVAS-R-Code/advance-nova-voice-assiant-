# Nova AI Voice Assistant

Advanced AI Voice Assistant built with React (Frontend) and Django (Backend).

## Features

- **Voice Recognition**: Speak naturally and Nova will understand
- **Text-to-Speech**: Nova responds with natural voice
- **AI Brain**: Industry-level responses with context awareness
- **Professional UI**: Modern, sleek interface with animations

## Tech Stack

- **Frontend**: React 18, Framer Motion, Axios
- **Backend**: Django 4.2, Django REST Framework
- **APIs**: Web Speech API for voice

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend runs at: http://localhost:8000

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000

## Usage

1. Open http://localhost:3000 in your browser
2. Click the microphone button or type in the input
3. Try commands like:
   - "Hello Nova"
   - "What is artificial intelligence?"
   - "Tell me a joke"
   - "Calculate 5 + 3"
   - "What time is it?"

## API Endpoints

- `POST /api/chat/` - Chat with AI
- `GET /api/status/` - Health check
- `GET /api/topics/` - Available knowledge topics
