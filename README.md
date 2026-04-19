# AI Data Analyst

AI-powered data analysis platform.

## Local Development

### Backend
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your values
uvicorn main:app --reload

### Frontend
cd frontend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev

## Tech Stack
- Frontend: React + Vite → Vercel
- Backend: FastAPI + Python → Render
- Database: PostgreSQL → Supabase
- AI: GitHub Models (Azure AI Inference SDK)
