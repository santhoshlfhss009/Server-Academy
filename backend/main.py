"""120-Day Roadmap Tracker API (FastAPI).

Stores only your progress (status + notes) per day. The roadmap itself is days.json.
Env vars:
  DATABASE_URL  Postgres URL (Neon free tier) in production. Default: local SQLite file.
  EDIT_KEY      Secret needed to change progress and to read notes. If empty, the API is open (local dev only).
  CORS_ORIGINS  Comma separated front-end origins, e.g. https://yourname.github.io
"""
import hmac
import io
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, Integer, String, Text, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DAYS = json.loads((Path(__file__).parent / "days.json").read_text(encoding="utf-8"))
DAY_NUMBERS = {d["day"] for d in DAYS}
STATUSES = ("Not started", "In progress", "Completed", "Needs revision")

EDIT_KEY = os.getenv("EDIT_KEY", "")
if not EDIT_KEY:
    print("WARNING: EDIT_KEY is not set. Anyone can edit progress. Fine for local dev only.")

db_url = os.getenv("DATABASE_URL", "sqlite:///./progress.db")
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+psycopg2://", 1)
engine = create_engine(
    db_url,
    pool_pre_ping=True,  # free Postgres hosts close idle connections
    connect_args={"check_same_thread": False} if db_url.startswith("sqlite") else {},
)
Session = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()


class Progress(Base):
    __tablename__ = "progress"
    day = Column(Integer, primary_key=True)
    status = Column(String(20), nullable=False, default="Not started")
    notes = Column(Text, nullable=False, default="")
    updated_at = Column(DateTime(timezone=True))


Base.metadata.create_all(engine)

app = FastAPI(title="Roadmap Tracker API")
origins = [o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "PUT"],
    allow_headers=["Content-Type", "X-Edit-Key"],
)


def is_owner(x_edit_key: Optional[str] = Header(default=None)) -> bool:
    if not EDIT_KEY:
        return True
    return hmac.compare_digest((x_edit_key or "").encode(), EDIT_KEY.encode())


def require_owner(ok: bool = Depends(is_owner)) -> None:
    if not ok:
        raise HTTPException(status_code=401, detail="Invalid edit key")


class Update(BaseModel):
    status: Optional[Literal["Not started", "In progress", "Completed", "Needs revision"]] = None
    notes: Optional[str] = Field(default=None, max_length=5000)


@app.api_route("/api/health", methods=["GET", "HEAD"])
def health():
    return {"ok": True}


@app.get("/api/progress")
def get_progress(owner: bool = Depends(is_owner)):
    """Statuses are public. Notes are returned only with a valid edit key."""
    with Session() as s:
        rows = s.query(Progress).all()
    return {
        "editable": owner,
        "progress": {
            str(r.day): {"status": r.status, **({"notes": r.notes} if owner else {})} for r in rows
        },
    }


@app.put("/api/progress/{day}", dependencies=[Depends(require_owner)])
def put_progress(day: int, body: Update):
    if day not in DAY_NUMBERS:
        raise HTTPException(status_code=404, detail="Unknown day")
    with Session() as s:
        row = s.get(Progress, day) or Progress(day=day, status="Not started", notes="")
        if body.status is not None:
            row.status = body.status
        if body.notes is not None:
            row.notes = body.notes
        row.updated_at = datetime.now(timezone.utc)
        s.add(row)
        s.commit()
        return {"day": day, "status": row.status, "notes": row.notes}


@app.get("/api/export.xlsx", dependencies=[Depends(require_owner)])
def export_xlsx():
    with Session() as s:
        prog = {r.day: r for r in s.query(Progress).all()}
    wb = Workbook()
    ws = wb.active
    ws.title = "120-Day Master Plan"
    head = ["Day", "Phase", "Daily Topic", "Deep Concepts to Master", "Hands-on Lab / Assignment", "Status", "Notes / Questions"]
    ws.append(head)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="C4301C")
    for d in DAYS:
        p = prog.get(d["day"])
        ws.append([
            d["day"], f"Phase {d['phase']} — {d['sub']}", d["topic"], d["concepts"], d["lab"],
            p.status if p else "Not started", p.notes if p else "",
        ])
    for col, w in zip("ABCDEFG", (6, 38, 36, 60, 50, 16, 50)):
        ws.column_dimensions[col].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.freeze_panes = "A2"
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="roadmap-progress.xlsx"'},
    )
