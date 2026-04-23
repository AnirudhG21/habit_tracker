from __future__ import annotations

import uuid
from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.items import Habit
from app.models.user import User
from app.schemas.items import HabitCreate, HabitOut

router = APIRouter()


@router.get("", response_model=list[HabitOut])
def list_habits(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Habit).where(Habit.user_id == user.id).order_by(Habit.created_at.desc())).all()
    return [
        HabitOut(
            id=r.id,
            name=r.name,
            streak=r.streak,
            last_completed_date=r.last_completed_date,
            created_at=r.created_at,
        )
        for r in rows
    ]


@router.post("", response_model=HabitOut)
def create_habit(data: HabitCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = Habit(user_id=user.id, name=data.name.strip(), streak=0, last_completed_date=None)
    db.add(item)
    db.commit()
    db.refresh(item)
    return HabitOut(
        id=item.id,
        name=item.name,
        streak=item.streak,
        last_completed_date=item.last_completed_date,
        created_at=item.created_at,
    )


@router.post("/{habit_id}/complete", response_model=HabitOut)
def complete_habit(habit_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.get(Habit, habit_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")

    today = date.today()
    if item.last_completed_date != today:
        item.streak = (item.streak or 0) + 1
        item.last_completed_date = today
    db.commit()
    db.refresh(item)
    return HabitOut(
        id=item.id,
        name=item.name,
        streak=item.streak,
        last_completed_date=item.last_completed_date,
        created_at=item.created_at,
    )


@router.delete("/{habit_id}")
def delete_habit(habit_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    res = db.execute(delete(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Not found")
    db.commit()
    return {"ok": True}

