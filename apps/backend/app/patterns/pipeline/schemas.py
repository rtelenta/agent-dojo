from pydantic import BaseModel


class PipelineRunRequest(BaseModel):
    genre: str
