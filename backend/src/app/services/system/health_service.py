from typing import Literal

from sqlalchemy.ext.asyncio import AsyncEngine

from app.core.cache.redis import RedisCache
from app.schemas.system import HealthResponse


class HealthService:
    def __init__(self, engine: AsyncEngine, redis_cache: RedisCache):
        self.engine = engine
        self.redis_cache = redis_cache

    async def check(self) -> HealthResponse:
        try:
            async with self.engine.connect() as connection:
                await connection.exec_driver_sql("SELECT 1")
        except Exception:
            database: Literal["online", "offline"] = "offline"
        else:
            database = "online"

        try:
            await self.redis_cache.ping()
        except Exception:
            redis: Literal["online", "offline"] = "offline"
        else:
            redis = "online"

        return HealthResponse(database=database, redis=redis)
