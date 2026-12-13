"""Import the bundled catalog expansion. Run as python -m scripts.seed_catalog_expansion."""

import asyncio
import json
from pathlib import Path
from unicodedata import normalize

from sqlalchemy import select, text

from app.core.database import AsyncSessionLocal, engine
from app.models.anime import Anime, AnimeStatus, AnimeType
from app.models.genre import Genre


DATA_FILE = Path(__file__).with_name("catalog_expansion.json")


def title_key(title: str) -> str:
    return "".join(char for char in normalize("NFKC", title).casefold() if char.isalnum())


def title_keys(local: str, english: str | None, year: int | None) -> set[tuple[str, int | None]]:
    return {(title_key(title), year) for title in (local, english) if title}


async def seed() -> int:
    catalog = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    async with AsyncSessionLocal.begin() as db:
        if db.get_bind().dialect.name == "postgresql":
            await db.execute(text("LOCK TABLE genres, anime IN SHARE ROW EXCLUSIVE MODE"))

        existing = await db.execute(select(Anime.title, Anime.title_en, Anime.year))
        known_titles = {
            key
            for title, title_en, year in existing
            for key in title_keys(title, title_en, year)
        }
        genres = list(await db.scalars(select(Genre)))
        genres_by_slug = {genre.slug: genre for genre in genres}
        genres_by_name = {genre.name.casefold(): genre for genre in genres}
        new_titles = 0

        for entry in catalog["anime"]:
            keys = title_keys(entry["title"], entry["title_en"], entry["year"])
            if keys & known_titles:
                continue

            anime_genres = []
            for slug in entry["genres"]:
                name = catalog["genres"][slug]
                genre = genres_by_slug.get(slug) or genres_by_name.get(name.casefold())
                if genre is None:
                    genre = Genre(name=name, slug=slug)
                    db.add(genre)
                    genres_by_name[name.casefold()] = genre
                genres_by_slug[slug] = genre
                anime_genres.append(genre)

            attributes = {key: value for key, value in entry.items() if key not in {"genres", "source"}}
            attributes["type"] = AnimeType(attributes["type"])
            attributes["status"] = AnimeStatus(attributes["status"])
            db.add(Anime(**attributes, genres=anime_genres))
            known_titles.update(keys)
            new_titles += 1

    # Defaults keep community scores empty until a local user rates a title.
    return new_titles


async def main() -> None:
    try:
        added = await seed()
        print(f"Добавлено аниме: {added}")
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
