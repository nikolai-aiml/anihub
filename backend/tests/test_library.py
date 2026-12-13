"""Тесты библиотеки."""

from datetime import datetime, timezone

import pytest
from sqlalchemy import insert

from app.models.anime import anime_genres
from app.models.genre import Genre
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_add_to_library(client: AsyncClient, user_headers, anime):
    """Добавить в библиотеку."""
    response = await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["anime_id"] == anime.id
    assert data["status"] == "watching"


@pytest.mark.asyncio
async def test_add_to_library_duplicate(client: AsyncClient, user_headers, anime):
    """Дубликат → 409."""
    await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    response = await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "planned"},
    )
    assert response.status_code == 409


@pytest.mark.asyncio
async def test_update_library_status(client: AsyncClient, user_headers, anime):
    """Обновить статус."""
    await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    response = await client.patch(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "completed"},
    )
    assert response.status_code == 200
    assert response.json()["status"] == "completed"


@pytest.mark.asyncio
async def test_library_filter_by_status(client: AsyncClient, user_headers, anime, db_session):
    """Фильтр по статусу."""
    from tests.conftest import create_test_anime

    anime2 = await create_test_anime(db_session, title="Anime 2")

    await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    await client.post(
        f"/api/v1/users/me/library/{anime2.id}",
        headers=user_headers,
        json={"status": "completed"},
    )

    response = await client.get(
        "/api/v1/users/me/library?status=watching",
        headers=user_headers,
    )
    data = response.json()
    assert len(data) == 1
    assert data[0]["status"] == "watching"


@pytest.mark.asyncio
async def test_library_stats(client: AsyncClient, user_headers, anime):
    """Статистика по статусам."""
    await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    response = await client.get(
        "/api/v1/users/me/library/stats",
        headers=user_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["watching"] == 1
    assert data["completed"] == 0


@pytest.mark.asyncio
async def test_remove_from_library(client: AsyncClient, user_headers, anime):
    """Удалить из библиотеки."""
    await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "watching"},
    )
    response = await client.delete(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
    )
    assert response.status_code == 204


@pytest.mark.asyncio
async def test_invalid_status(client: AsyncClient, user_headers, anime):
    """Невалидный статус → 422."""
    response = await client.post(
        f"/api/v1/users/me/library/{anime.id}",
        headers=user_headers,
        json={"status": "invalid_status"},
    )
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_progress_updates_are_bounded_idempotent_and_private(
    client: AsyncClient, user_headers, user2_headers, anime
):
    library = f"/api/v1/users/me/library/{anime.id}"
    created = await client.post(library, headers=user_headers, json={"status": "planned"})
    assert created.json()["episodes_watched"] == 0

    for watched in (1, 1, 2, 1):
        progress = await client.patch(
            f"{library}/progress", headers=user_headers, json={"episodes_watched": watched}
        )
        assert progress.status_code == 200
        assert progress.json()["status"] == "watching"

    assert progress.json()["episodes_watched"] == 2
    assert (await client.patch(
        f"{library}/progress", headers=user_headers,
        json={"episodes_watched": anime.episodes_total + 1},
    )).status_code == 422
    assert (await client.patch(
        f"{library}/progress", headers=user2_headers, json={"episodes_watched": 1}
    )).status_code == 404

    final_progress = await client.patch(
        f"{library}/progress", headers=user_headers,
        json={"episodes_watched": anime.episodes_total},
    )
    assert final_progress.json()["status"] == "watching"
    complete = await client.patch(library, headers=user_headers, json={"status": "completed"})
    assert complete.json()["completed_at"]


@pytest.mark.asyncio
async def test_yearly_statistics_uses_completion_genres_and_own_perfect_scores(
    client: AsyncClient, user_headers, user2_headers, anime, db_session
):
    genre = Genre(name="Fantasy", slug="fantasy")
    db_session.add(genre)
    await db_session.flush()
    await db_session.execute(insert(anime_genres).values(anime_id=anime.id, genre_id=genre.id))
    await db_session.commit()
    year = datetime.now(timezone.utc).year

    library = f"/api/v1/users/me/library/{anime.id}"
    completed = await client.post(library, headers=user_headers, json={"status": "completed"})
    assert completed.status_code == 201
    rated = await client.post(
        f"/api/v1/anime/{anime.id}/rating", headers=user_headers, json={"value": 10}
    )
    assert rated.is_success

    yearly = "/api/v1/users/me/statistics/yearly"
    result = await client.get(yearly, headers=user_headers, params={"year": year})
    assert result.json() == {
        "year": year,
        "completed_count": 1,
        "top_genres": [{"genre": "Fantasy", "count": 1}],
        "perfect_scores": [{"id": anime.id, "title": anime.title}],
    }
    prior_year = await client.get(yearly, headers=user_headers, params={"year": year - 1})
    other_user = await client.get(yearly, headers=user2_headers, params={"year": year})
    for empty in (prior_year, other_user):
        assert empty.json()["completed_count"] == 0
        assert empty.json()["top_genres"] == []
        assert empty.json()["perfect_scores"] == []
