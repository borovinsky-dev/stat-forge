from fastapi import Request
from app.db.db_connection import engine
from app.services.system import HealthService


def get_health_service(request: Request) -> HealthService:
    return HealthService(engine, request.app.state.redis)
