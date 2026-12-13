import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { animeApi } from "../api/anime";
import { EpisodeSelector } from "../components/EpisodeSelector";
import { ErrorState } from "../components/ErrorState";
import { Loader } from "../components/Loader";
import { VideoPlayer } from "../components/VideoPlayer";
import type { Episode } from "../types";

function episodeNumber(value: string | null | undefined) {
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

function isCatalogTestEpisode(episode: Episode) {
  return episode.title === "Тестовый эпизод" &&
    episode.description === "Это тестовый эпизод для проверки плеера.";
}

export function Watch() {
  const { animeId, episodeNumber: routeNumber } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = episodeNumber(animeId);
  const number = routeNumber == null ? 1 : episodeNumber(routeNumber);

  const animeQuery = useQuery({
    queryKey: ["anime", id],
    queryFn: () => animeApi.getById(id!),
    enabled: id !== null,
  });
  const structureQuery = useQuery({
    queryKey: ["watch-seasons", id],
    queryFn: () => animeApi.seasons(id!),
    enabled: id !== null,
  });
  const structure = structureQuery.data;
  const requestedSeason = params.get("season");
  const selectedSeason = requestedSeason == null
    ? structure?.default_season
    : episodeNumber(requestedSeason);
  const season = structure?.seasons.find((item) => item.number === selectedSeason);
  const seasonAnimeId = season?.anime_id ?? null;
  const episodesQuery = useQuery({
    queryKey: ["episodes", seasonAnimeId],
    queryFn: () => animeApi.listEpisodes(seasonAnimeId!),
    enabled: seasonAnimeId !== null,
  });

  if (animeQuery.isLoading || structureQuery.isLoading) return <Loader />;
  const anime = animeQuery.data;
  if (!anime || !structure) {
    return (
      <ErrorState
        title={id === null ? "Аниме не найдено" : "Не удалось открыть просмотр"}
        onRetry={id === null ? undefined : () => {
          void animeQuery.refetch();
          void structureQuery.refetch();
        }}
      />
    );
  }

  if (!season || number === null || number > Math.max(1, season.episode_count)) {
    return (
      <div className="container mx-auto px-6 py-16 text-center">
        <h1 className="mb-4 text-xl font-bold">Сезон или серия не найдены</h1>
        <Link to={`/watch/${anime.id}`} className="btn-primary">Открыть доступные серии</Link>
      </div>
    );
  }

  const watchPath = (seasonNumber: number, ep: number) =>
    `/watch/${anime.id}/${ep}?season=${seasonNumber}`;
  const episodes = new Map(
    (episodesQuery.data ?? []).filter((item) => !isCatalogTestEpisode(item))
      .map((item) => [item.number, item])
  );
  const episode = episodes.get(number);
  const film = anime.type === "movie";
  const title = film ? structure.title : `${structure.title} — сезон ${season.number}, серия ${number}`;
  const seasonIndex = structure.seasons.indexOf(season);
  const previousSeason = structure.seasons[seasonIndex - 1];
  const nextSeason = structure.seasons[seasonIndex + 1];
  const previous = number > 1 ? watchPath(season.number, number - 1)
    : previousSeason?.episode_count ? watchPath(previousSeason.number, previousSeason.episode_count) : null;
  const next = number < season.episode_count ? watchPath(season.number, number + 1)
    : nextSeason?.episode_count ? watchPath(nextSeason.number, 1) : null;
  const selectionKey = `${anime.id}:${season.number}:${number}`;

  return (
    <div className="page-shell">
      <Link to={`/anime/${anime.id}`} className="mb-4 inline-flex text-sm text-gray-400 hover:text-white">
        ← К карточке аниме
      </Link>
      <header className="mb-5">
        <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{structure.title}</h1>
        {!film && (
          <p className="mt-2 text-sm text-violet-200" aria-live="polite">
            {season.episode_count > 0 ? `Сезон ${season.number} · Серия ${number}` : `Сезон ${season.number}`}
            {season.label ? ` · ${season.label}` : ""}
          </p>
        )}
      </header>

      <div className={`grid items-start gap-5 ${film ? "max-w-5xl" : "lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_21rem]"}`}>
        <div className="min-w-0">
          <VideoPlayer
            key={`${selectionKey}:${episode?.video_url ?? ""}`}
            title={title}
            episode={episode}
            checkingSource={episodesQuery.isLoading}
            sourceError={episodesQuery.isError}
          />
          {(episode?.title || episode?.description) && (
            <div className="mt-5">
              {episode.title && <h2 className="font-semibold">{episode.title}</h2>}
              {episode.description && <p className="mt-2 whitespace-pre-line text-gray-300">{episode.description}</p>}
            </div>
          )}
          {(previous || next) && (
            <nav aria-label="Переход между сериями" className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {previous && <Link className="btn-ghost" to={previous}>← Предыдущая серия</Link>}
              {next && <Link className="btn-primary ml-auto" to={next}>Следующая серия →</Link>}
            </nav>
          )}
        </div>

        {!film && (
          <EpisodeSelector
            key={selectionKey}
            seasons={structure.seasons}
            season={season}
            number={number}
            episodes={episodes}
            watchPath={watchPath}
            selectSeason={(newSeason) => navigate(watchPath(newSeason, 1))}
          />
        )}
      </div>
    </div>
  );
}
