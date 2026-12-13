from dataclasses import dataclass

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.anime import Anime, AnimeType
from app.models.episode import Episode
from app.schemas.episode import WatchSeason, WatchStructure


@dataclass(frozen=True)
class Season:
    catalog_title: str
    episodes: int
    label: str | None = None


# Related catalog entries retain their own IDs and episode numbering.
SERIES_SEASONS = (
    (
        Season("Attack on Titan", 25),
        Season("Attack on Titan Season 2", 12),
        Season("Attack on Titan Season 3", 22),
        Season("Attack on Titan: The Final Season", 28, "Финальный сезон"),
    ),
    (
        Season("Demon Slayer", 26),
        Season("Demon Slayer Season 2", 18, "Поезд и квартал красных фонарей"),
        Season("Demon Slayer: Swordsmith Village Arc", 11, "Деревня кузнецов"),
        Season("Demon Slayer: Hashira Training Arc", 8, "Тренировки столпов"),
    ),
    (
        Season("Jujutsu Kaisen", 24),
        Season("Jujutsu Kaisen Season 2", 23),
    ),
    (
        Season("Vinland Saga", 24),
        Season("Vinland Saga Season 2", 24),
    ),
    (
        Season("Mob Psycho 100", 12),
        Season("Mob Psycho 100 II", 13),
        Season("Mob Psycho 100 III", 12),
    ),
    (
        Season("Tokyo Revengers", 24),
        Season("Tokyo Revengers: Christmas Showdown", 13, "Рождественская битва"),
        Season("Tokyo Revengers: Tenjiku Arc", 13, "Арка Тэндзику"),
    ),
    (
        Season("My Hero Academia", 13),
        Season("My Hero Academia Season 2", 25),
        Season("My Hero Academia Season 3", 25),
        Season("My Hero Academia Season 4", 25),
        Season("My Hero Academia Season 5", 25),
        Season("My Hero Academia Season 6", 25),
        Season("My Hero Academia Season 7", 21),
    ),
)
GROUPS_BY_TITLE = {
    season.catalog_title.casefold(): group
    for group in SERIES_SEASONS
    for season in group
}


async def watch_structure(db: AsyncSession, anime: Anime) -> WatchStructure:
    title = (anime.title_en or "").casefold()
    group = GROUPS_BY_TITLE.get(title) if anime.type == AnimeType.TV else None
    if group is None:
        last_episode = await db.scalar(
            select(func.max(Episode.number)).where(Episode.anime_id == anime.id)
        )
        declared_count = 1 if anime.type == AnimeType.MOVIE else (anime.episodes_total or 0)
        episode_count = max(declared_count, last_episode or 0)
        return WatchStructure(title=anime.title, default_season=1, seasons=[
            WatchSeason(number=1, episode_count=episode_count, anime_id=anime.id),
        ])

    keys = [season.catalog_title.casefold() for season in group]
    rows = await db.execute(
        select(Anime.title_en, Anime.id, Anime.title, func.max(Episode.number))
        .outerjoin(Episode, Episode.anime_id == Anime.id)
        .where(Anime.type == AnimeType.TV, func.lower(Anime.title_en).in_(keys))
        .group_by(Anime.id, Anime.title_en, Anime.title)
        .order_by(Anime.id.desc())
    )
    catalog_entries = {}
    for name, anime_id, display_title, last_episode in rows:
        key = name.casefold()
        if anime_id == anime.id or key not in catalog_entries:
            catalog_entries[key] = (anime_id, last_episode or 0, display_title)

    seasons = []
    for number, season in enumerate(group, start=1):
        anime_id, last_episode, _ = catalog_entries.get(season.catalog_title.casefold(), (None, 0, None))
        seasons.append(WatchSeason(
            number=number,
            label=season.label,
            episode_count=max(season.episodes, last_episode),
            anime_id=anime_id,
        ))
    _, _, series_title = catalog_entries.get(keys[0], (None, 0, anime.title))
    return WatchStructure(title=series_title, default_season=keys.index(title) + 1, seasons=seasons)
