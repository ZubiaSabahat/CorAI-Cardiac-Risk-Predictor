# CorAI Web App

The full-stack web app for CorAI (React frontend + Flask backend). See the [main project README](../README.md) for the complete picture, including the model-training notebook.

## Setup

### Backend (Flask)

```bash
cd backend
pip install -r requirements.txt
python app.py
```
Runs at `http://localhost:5000`.

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:3000`.

Both servers must run at the same time — the Vite dev server proxies `/predict` and `/health` requests to Flask automatically (see `frontend/vite.config.js`).

## API

| Method | Endpoint   | Description                                  |
|--------|------------|-----------------------------------------------|
| POST   | `/predict` | Accepts patient data, returns CHD risk prediction |
| GET    | `/health`  | Health check, returns the active model name  |
