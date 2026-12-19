# Test Platform

Test Platform is a full-stack chatbot management application. It provides a React
and Material UI frontend for managing chatbots and monitoring activity, plus a
FastAPI backend for authentication, chatbot data, document uploads, chat
conversations, and analytics.

## Technology

- **Frontend:** React, Vite, Material UI, Tailwind CSS, React Router, Recharts
- **Backend:** Python, FastAPI, Pydantic
- **Data and AI:** MongoDB, Ollama

## Project Structure

```text
.
├── client/   # React web application
└── server/   # FastAPI backend
```

## Prerequisites

- Node.js and npm
- Python 3.9 or newer
- MongoDB
- Ollama

## Setup

### Backend

```bash
cd server
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Update `server/.env` with your MongoDB, JWT, and Ollama settings. Start MongoDB
and Ollama, then run the API:

```bash
ollama serve
ollama pull llama2
python run.py
```

The API runs at `http://localhost:8000`. Interactive API documentation is
available at `http://localhost:8000/api/docs`.

### Frontend

```bash
cd client
npm install
npm run dev
```

The Vite development server will print the local application URL.

## Main Features

- User registration and login
- Role-based access control
- Chatbot creation and management
- Local Ollama-powered chat responses
- Streaming conversations
- Document uploads and knowledge base data
- Dashboard statistics and usage charts

## License

MIT
