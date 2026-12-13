from fastapi import APIRouter

from app.api.deps import DbSession
from app.schemas.episode import EpisodeRead, WatchStructure
from app.services.anime import AnimeService
from app.services.episode import EpisodeService
from app.services.watch_seasons import watch_structure

router = APIRouter(prefix="/anime/{anime_id}", tags=["episodes"])


@router.get("/seasons", response_model=WatchStructure)
async def list_watch_seasons(anime_id: int, db: DbSession) -> WatchStructure:
    anime = await AnimeService(db).get_anime(anime_id)
    return await watch_structure(db, anime)


@router.get("/episodes", response_model=list[EpisodeRead])
async def list_episodes(
    anime_id: int,
    db: DbSession,
) -> list[EpisodeRead]:
    """Список эпизодов аниме."""
    return await EpisodeService(db).list_episodes(anime_id)


@router.get("/episodes/{number}", response_model=EpisodeRead)
async def get_episode(
    anime_id: int,
    number: int,
    db: DbSession,
) -> EpisodeRead:
    """Конкретный эпизод."""
    return await EpisodeService(db).get_episode(anime_id, number)