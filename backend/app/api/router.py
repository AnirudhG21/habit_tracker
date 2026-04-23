from fastapi import APIRouter

from app.api.routes import auth, habits, inbox, me, notes, priorities

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(me.router, tags=["me"])
api_router.include_router(priorities.router, prefix="/priorities", tags=["priorities"])
api_router.include_router(inbox.router, prefix="/inbox", tags=["inbox"])
api_router.include_router(notes.router, prefix="/notes", tags=["notes"])
api_router.include_router(habits.router, prefix="/habits", tags=["habits"])

