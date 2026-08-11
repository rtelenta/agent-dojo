from pydantic import BaseModel


class OrchestratorRunRequest(BaseModel):
    title: str
