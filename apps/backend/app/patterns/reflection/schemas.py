from pydantic import BaseModel


class ReflectionRunRequest(BaseModel):
    title: str
