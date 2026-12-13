from app.models.anime import Anime, AnimeType
from app.models.episode import Episode


async def test_franchise_seasons_use_catalog_entries_and_keep_existing_episode_urls(
    client, db_session
):
    first = Anime(title="Атака титанов", title_en="Attack on Titan", episodes_total=87)
    final = Anime(title="Финал", title_en="Attack on Titan: The Final Season")
    db_session.add_all([first, final])
    await db_session.flush()
    db_session.add(Episode(anime_id=final.id, number=1, video_url="/videos/episode.mp4"))
    await db_session.commit()

    first_response = await client.get(f"/api/v1/anime/{first.id}/seasons")
    assert first_response.status_code == 200
    assert first_response.json()["default_season"] == 1
    assert first_response.json()["title"] == first.title
    seasons = first_response.json()["seasons"]
    assert [season["episode_count"] for season in seasons] == [25, 12, 22, 28]
    assert [season["anime_id"] for season in seasons] == [first.id, None, None, final.id]

    final_response = await client.get(f"/api/v1/anime/{final.id}/seasons")
    assert final_response.json()["default_season"] == 4
    assert final_response.json()["title"] == first.title
    assert final_response.json()["seasons"] == seasons
    legacy = await client.get(f"/api/v1/anime/{final.id}/episodes/1")
    assert legacy.status_code == 200
    assert legacy.json()["video_url"] == "/videos/episode.mp4"


async def test_standalone_titles_use_episode_count_without_video_rows(client, db_session):
    film = Anime(title="Фильм", type=AnimeType.MOVIE)
    show = Anime(title="Новый сериал", episodes_total=12)
    unknown = Anime(title="Анонс")
    db_session.add_all([film, show, unknown])
    await db_session.commit()

    for anime, expected_count in [(film, 1), (show, 12), (unknown, 0)]:
        seasons = await client.get(f"/api/v1/anime/{anime.id}/seasons")
        assert seasons.status_code == 200
        assert seasons.json() == {
            "title": anime.title,
            "default_season": 1,
            "seasons": [{
                "number": 1,
                "label": None,
                "episode_count": expected_count,
                "anime_id": anime.id,
            }],
        }
        assert (await client.get(f"/api/v1/anime/{anime.id}/episodes")).json() == []
