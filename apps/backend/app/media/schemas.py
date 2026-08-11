from pydantic import BaseModel, ConfigDict, Field


class MediaOut(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: int
    title: str
    genres: list[str]
    average_score: int | None = Field(serialization_alias="averageScore")
    popularity: int | None
    description: str | None
