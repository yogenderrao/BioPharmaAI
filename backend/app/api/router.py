from fastapi import APIRouter

from app.config import settings
from app.api.endpoints import health, research, report

api_router = APIRouter(prefix=settings.api_prefix)
api_router.include_router(health.router)
api_router.include_router(research.router)
api_router.include_router(report.router)
