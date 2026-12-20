# Simple Image Analyzer

Upload an image, process it with Python and OpenCV, and view the result in React.

## Tech stack
- Backend: Python, FastAPI, Uvicorn, OpenCV
- Frontend: React, Vite

## Run the backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

API docs: http://127.0.0.1:8000/docs

## Run the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (the backend must be running).
