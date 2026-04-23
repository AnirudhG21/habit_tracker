from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.items import Note
from app.models.user import User
from app.schemas.items import NoteOut, NoteUpsert

router = APIRouter()


@router.get("", response_model=list[NoteOut])
def list_notes(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Note).where(Note.user_id == user.id).order_by(Note.updated_at.desc())).all()
    return [NoteOut(id=r.id, title=r.title, body=r.body, updated_at=r.updated_at) for r in rows]


@router.post("", response_model=NoteOut)
def upsert_note(data: NoteUpsert, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    if data.id:
        note = db.get(Note, data.id)
        if note is None or note.user_id != user.id:
            raise HTTPException(status_code=404, detail="Not found")
        note.title = data.title.strip()
        note.body = data.body
        note.updated_at = now
        db.commit()
        db.refresh(note)
        return NoteOut(id=note.id, title=note.title, body=note.body, updated_at=note.updated_at)

    note = Note(user_id=user.id, title=data.title.strip(), body=data.body, updated_at=now, created_at=now)
    db.add(note)
    db.commit()
    db.refresh(note)
    return NoteOut(id=note.id, title=note.title, body=note.body, updated_at=note.updated_at)


@router.delete("/{note_id}")
def delete_note(note_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    res = db.execute(delete(Note).where(Note.id == note_id, Note.user_id == user.id))
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Not found")
    db.commit()
    return {"ok": True}

