from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.library import LibraryStatus
from app.schemas.anime import AnimeListItem


class LibraryEntryCreate(BaseModel):
    status: LibraryStatus = LibraryStatus.PLANNED


class LibraryEntryUpdate(BaseModel):
    status: LibraryStatus


class LibraryProgressUpdate(BaseModel):
    episodes_watched: int = Field(ge=1, le=2147483647)


class LibraryEntryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    anime_id: int
    status: LibraryStatus
    episodes_watched: int
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime
    anime: AnimeListItem