from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    api: Literal["online"] = "online"
    database: Literal["online", "offline"]
    redis: Literal["online", "offline"]
