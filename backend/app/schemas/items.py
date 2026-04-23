from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field


class PriorityOut(BaseModel):
    id: uuid.UUID
    title: str
    done: bool
    created_at: datetime


class PriorityCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)


class InboxOut(BaseModel):
    id: uuid.UUID
    text: str
    done: bool
    created_at: datetime


class InboxCreate(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class NoteOut(BaseModel):
    id: uuid.UUID
    title: str
    body: str
    updated_at: datetime


class NoteUpsert(BaseModel):
    id: uuid.UUID | None = None
    title: str = Field(min_length=1, max_length=240)
    body: str = Field(default="", max_length=200_000)


class HabitOut(BaseModel):
    id: uuid.UUID
    name: str
    streak: int
    last_completed_date: date | None
    created_at: datetime


class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=240)

