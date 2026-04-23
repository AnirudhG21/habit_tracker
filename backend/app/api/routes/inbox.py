from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.items import InboxItem
from app.models.user import User
from app.schemas.items import InboxCreate, InboxOut

router = APIRouter()


@router.get("", response_model=list[InboxOut])
def list_inbox(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(InboxItem).where(InboxItem.user_id == user.id).order_by(InboxItem.created_at.desc())).all()
    return [InboxOut(id=r.id, text=r.text, done=r.done, created_at=r.created_at) for r in rows]


@router.post("", response_model=InboxOut)
def create_inbox(data: InboxCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = InboxItem(user_id=user.id, text=data.text.strip(), done=False)
    db.add(item)
    db.commit()
    db.refresh(item)
    return InboxOut(id=item.id, text=item.text, done=item.done, created_at=item.created_at)


@router.post("/{item_id}/toggle", response_model=InboxOut)
def toggle_inbox(item_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.get(InboxItem, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")
    item.done = not item.done
    db.commit()
    db.refresh(item)
    return InboxOut(id=item.id, text=item.text, done=item.done, created_at=item.created_at)


@router.delete("/{item_id}")
def delete_inbox(item_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    res = db.execute(delete(InboxItem).where(InboxItem.id == item_id, InboxItem.user_id == user.id))
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Not found")
    db.commit()
    return {"ok": True}

