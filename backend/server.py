"""Tripper API.

Serves the road-trip planner in ai_workflow.py.

    .venv/bin/python backend/server.py

POST /api/plan-trip
"""

import threading

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ai_workflow import plan_trip

app = FastAPI(title="Tripper")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_plan_lock = threading.Lock()


class TripRequest(BaseModel):
    start: str = Field(min_length=1)
    end: str = Field(min_length=1)
    wantToSee: str = ""
    car: str = "Minivan"
    people: int = Field(default=4, ge=1, le=15)
    allergies: str = "None"


def _status():
    return {
        "service": "Tripper",
        "status": "online",
        "endpoint": "/api/plan-trip",
        "method": "POST",
    }


@app.get("/")
@app.get("/api/health")
def health():
    return _status()


@app.post("/api/plan-trip")
def plan(body: TripRequest):
    with _plan_lock:
        try:
            return plan_trip(
                start=body.start,
                end=body.end,
                want_to_see=body.wantToSee,
                car=body.car,
                people=body.people,
                allergies=body.allergies,
                verbose=True,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            raise HTTPException(status_code=502, detail=str(exc)) from exc


if __name__ == "__main__":
    print("Tripper API at http://127.0.0.1:8000")
    print("POST http://127.0.0.1:8000/api/plan-trip")
    uvicorn.run(app, host="127.0.0.1", port=8000)
