from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.items import Priority
from app.models.user import User
from app.schemas.items import PriorityCreate, PriorityOut

router = APIRouter()


@router.get("", response_model=list[PriorityOut])
def list_priorities(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Priority).where(Priority.user_id == user.id).order_by(Priority.created_at.desc())).all()
    return [PriorityOut(id=r.id, title=r.title, done=r.done, created_at=r.created_at) for r in rows]


@router.post("", response_model=PriorityOut)
def create_priority(
    data: PriorityCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    item = Priority(user_id=user.id, title=data.title.strip(), done=False)
    db.add(item)
    db.commit()
    db.refresh(item)
    return PriorityOut(id=item.id, title=item.title, done=item.done, created_at=item.created_at)


@router.post("/{item_id}/toggle", response_model=PriorityOut)
def toggle_priority(item_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.get(Priority, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")
    item.done = not item.done
    db.commit()
    db.refresh(item)
    return PriorityOut(id=item.id, title=item.title, done=item.done, created_at=item.created_at)


@router.delete("/{item_id}")
def delete_priority(item_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    res = db.execute(delete(Priority).where(Priority.id == item_id, Priority.user_id == user.id))
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Not found")
    db.commit()
    return {"ok": True}

