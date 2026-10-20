# Flownotic Backend

This is the FastAPI backend for Flownotic, a platform for job searching and career roadmap generation.

## Features
- **Job Management**: CRUD operations for job listings.
- **Roadmap Generation**: AI-powered career roadmap generation using OpenAI.
- **Database**: PostgreSQL integration with SQLAlchemy.
- **CORS**: Configured for frontend integration.

## Setup

1. **Environment Variables**:
   Create a `.env` file in the root directory (one has been provided with placeholders).
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/dbname
   OPENAI_API_KEY=your_key_here
   ```

2. **Installation**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Running the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

## Project Structure
- `app/main.py`: Entry point and app configuration.
- `app/models/`: Database models (SQLAlchemy).
- `app/schemas/`: Pydantic models for validation.
- `app/routers/`: API endpoints.
- `app/services/`: Business logic (e.g., AI generation).
- `app/core/`: Database and core configurations.
