# Intelligent Document Summarization & Q&A System

A professional, industry-grade web application for summarizing documents and answering questions with citations, built for the MTech (AIU) mini project.

## 🚀 Features
- **Intelligent Summarization**: Generate Short, Medium, or Long summaries using LLMs.
- **RAG-based Q&A**: Ask questions and get answers backed by specific sources from the document.
- **"Anti-Gravity" UI**: A premium, modern interface with smooth animations and glassmorphism.
- **Multi-Format Support**: Upload PDF, DOCX, or TXT files.

## 🛠️ Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion.
- **Backend**: FastAPI, Python 3.10+.
- **AI/ML**: LangChain, ChromaDB, OpenAI/Groq.

## 📋 Prerequisites
- Python 3.10+
- Node.js 18+
- OpenAI API Key (or Groq API Key)

## ⚡ Quick Start

### 1. Backend Setup
Navigate to the `backend` folder:
```bash
cd backend
```

Create a virtual environment (optional but recommended):
```bash
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up environment variables:
- Rename `.env.example` to `.env`
- Add your `OPENAI_API_KEY` inside `.env`

Run the server:
```bash
uvicorn main:app --reload
```
The API will run at `http://localhost:8000`.

### 2. Frontend Setup
Open a new terminal and navigate to the `frontend` folder:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

## 📝 Usage
1.  **Upload**: Drag and drop a PDF or Word document.
2.  **Summarize**: Click "Short", "Medium", or "Long" to generate a summary.
3.  **Chat**: Type a question in the chat box to get an answer based on the document.

## 🎓 Viva Prep
See `viva_prep.md` for detailed explanation points and architecture diagrams.
