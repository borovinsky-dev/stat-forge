from typing import Any
from redis.asyncio import Redis
from json import dumps, loads


class RedisCache:
    def __init__(self, redis_url: str):
        self.redis = Redis.from_url(url=redis_url, decode_responses=True)

    # общий метод добавленмя в redis данных
    async def set(self, key: str, value: Any, ttl: int) -> None:
        try:
            value_json = dumps(value)
        except (TypeError, ValueError) as e:
            raise ValueError("Failed to serialize value to JSON") from e
        await self.redis.set(key, value_json, ex=ttl)

    async def get(self, key: str) -> Any | None:
        # existed_key = await self.redis.exists(key)
        # if existed_key == 0:
        #     return None
        value = await self.redis.get(key)
        if value is None:
            return None
        return loads(value)

    async def delete(self, key: str) -> None:
        await self.redis.delete(key)

    # для проверки, что соединение с URL работает
    async def ping(self) -> bool:
        return await self.redis.ping()

    # для закрытия соединения
    async def close(self) -> None:
        await self.redis.aclose()
