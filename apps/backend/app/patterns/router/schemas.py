from pydantic import BaseModel


class RouterRunRequest(BaseModel):
    query: str
