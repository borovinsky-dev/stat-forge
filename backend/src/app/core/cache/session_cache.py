from uuid import UUID
from datetime import datetime, timezone
from .redis import RedisCache


class SessionCache:
    def __init__(self, redis_cache: RedisCache):
        self.redis_cache = redis_cache

    async def set_session(
        self,
        token_hash: str,
        user_id: UUID,
        expires_at: datetime,
    ) -> None:
        now = datetime.now(timezone.utc)
        ttl = int((expires_at - now).total_seconds())
        if ttl <= 0:
            return

        key = f"session:{token_hash}"

        data_dict = {
            "user_id": str(user_id),
            "expires_at": expires_at.isoformat(),
        }

        await self.redis_cache.set(key, data_dict, ttl)

    async def get_session(self, token_hash: str) -> dict | None:
        key = f"session:{token_hash}"

        data = await self.redis_cache.get(key)

        if data is None:
            return None

        return {
            "user_id": UUID(data["user_id"]),
            "expires_at": datetime.fromisoformat(data["expires_at"]),
        }

    async def delete_session(self, token_hash: str) -> None:
        key = f"session:{token_hash}"
        await self.redis_cache.delete(key)
