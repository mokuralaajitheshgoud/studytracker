# FastAPI Main Application (Prompt 4)
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

app = FastAPI(title="Study Tracker API")

# --- Pydantic Models ---

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    subject_id: Optional[int] = None
    due_date: Optional[str] = None
    priority: int = 1

class TaskResponse(TaskCreate):
    task_id: int
    user_id: int
    is_completed: bool

class SessionStart(BaseModel):
    subject_id: Optional[int] = None
    session_type: str = "Pomodoro"

class SessionEnd(BaseModel):
    session_id: int
    end_time: datetime
    duration_minutes: int

class SubjectProgressUpdate(BaseModel):
    subject_id: int
    minutes_studied: int

# --- Dummy Database (In-memory for MVP) ---
tasks_db = []
sessions_db = []

# --- API Endpoints ---

@app.post("/api/sessions/start", status_code=201)
def start_session(session: SessionStart):
    """Start a new study session."""
    new_session = {
        "session_id": len(sessions_db) + 1,
        "user_id": 1,  # Assuming a logged-in user
        "subject_id": session.subject_id,
        "start_time": datetime.utcnow().isoformat(),
        "session_type": session.session_type,
        "status": "in_progress"
    }
    sessions_db.append(new_session)
    return {"message": "Session started", "session": new_session}

@app.post("/api/sessions/stop", status_code=200)
def stop_session(session: SessionEnd):
    """Stop an ongoing study session."""
    for s in sessions_db:
        if s["session_id"] == session.session_id:
            s["status"] = "completed"
            s["end_time"] = session.end_time.isoformat()
            s["duration_minutes"] = session.duration_minutes
            return {"message": "Session completed", "session": s}
    raise HTTPException(status_code=404, detail="Session not found")

@app.post("/api/tasks", status_code=201, response_model=TaskResponse)
def create_task(task: TaskCreate):
    """Create a new task."""
    new_task = {
        "task_id": len(tasks_db) + 1,
        "user_id": 1,
        "is_completed": False,
        **task.dict()
    }
    tasks_db.append(new_task)
    return new_task

@app.get("/api/schedule/daily", response_model=List[TaskResponse])
def get_daily_schedule():
    """Fetch the daily study schedule (Tasks and Due Cards)."""
    # For now, return all uncompleted tasks
    return [task for task in tasks_db if not task["is_completed"]]

@app.put("/api/subjects/{subject_id}/progress")
def update_subject_progress(subject_id: int, progress: SubjectProgressUpdate):
    """Update progress on a specific subject."""
    if subject_id != progress.subject_id:
        raise HTTPException(status_code=400, detail="Subject ID mismatch")
    
    return {"message": f"Progress updated. Added {progress.minutes_studied} mins to subject {subject_id}."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
