from fastapi import APIRouter, Depends

from app.api.dependencies.system import get_health_service
from app.schemas.system import HealthResponse
from app.services.system import HealthService

router = APIRouter(tags=["System"])


@router.get("/health", response_model=HealthResponse)
async def check_health(
    health_service: HealthService = Depends(get_health_service),
) -> HealthResponse:
    return await health_service.check()
