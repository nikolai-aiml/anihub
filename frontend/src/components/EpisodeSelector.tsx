import { useState } from "react";
import { Link } from "react-router-dom";
import type { Episode, WatchSeason } from "../types";

const EPISODES_PER_PAGE = 24;

interface EpisodeSelectorProps {
  seasons: WatchSeason[];
  season: WatchSeason;
  number: number;
  episodes: ReadonlyMap<number, Episode>;
  watchPath: (season: number, episode: number) => string;
  selectSeason: (season: number) => void;
}

export function EpisodeSelector({
  seasons, season, number, episodes, watchPath, selectSeason,
}: EpisodeSelectorProps) {
  const [page, setPage] = useState(Math.floor((number - 1) / EPISODES_PER_PAGE));
  const first = page * EPISODES_PER_PAGE + 1;
  const last = Math.min(first + EPISODES_PER_PAGE - 1, season.episode_count);
  const numbers = Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index);

  return (
    <aside className="h-fit rounded-2xl border border-border bg-surface p-4 sm:p-5" aria-labelledby="episodes-title">
      <h2 id="episodes-title" className="text-lg font-semibold">Сезоны и серии</h2>
      <label htmlFor="watch-season" className="mb-1.5 mt-4 block text-sm text-gray-300">Сезон</label>
      <select
        id="watch-season"
        className="input w-full"
        value={season.number}
        onChange={(event) => selectSeason(Number(event.target.value))}
      >
        {seasons.map((item) => (
          <option key={item.number} value={item.number}>
            Сезон {item.number}{item.label ? ` · ${item.label}` : ""}
          </option>
        ))}
      </select>

      {numbers.length > 0 ? (
        <nav aria-label="Серии выбранного сезона" className="mt-4">
          <div className="mb-3 flex items-center justify-between gap-2 text-sm text-gray-400">
            <span>{first === last ? `Серия ${first}` : `Серии ${first}–${last}`}</span>
            {season.episode_count > EPISODES_PER_PAGE && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Предыдущий список серий"
                  disabled={page === 0}
                  className="rounded-md px-2.5 py-1 text-white hover:bg-white/10 disabled:opacity-30"
                  onClick={() => setPage(page - 1)}
                >←</button>
                <button
                  type="button"
                  aria-label="Следующий список серий"
                  disabled={last >= season.episode_count}
                  className="rounded-md px-2.5 py-1 text-white hover:bg-white/10 disabled:opacity-30"
                  onClick={() => setPage(page + 1)}
                >→</button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-6 gap-2 lg:grid-cols-5">
            {numbers.map((episodeNumber) => {
              const active = episodeNumber === number;
              const episode = episodes.get(episodeNumber);
              return (
                <Link
                  key={episodeNumber}
                  to={watchPath(season.number, episodeNumber)}
                  aria-current={active ? "page" : undefined}
                  aria-label={`Серия ${episodeNumber}${episode?.title ? `: ${episode.title}` : ""}`}
                  className={`grid min-h-10 place-items-center rounded-lg border px-1 text-sm font-medium tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${active
                    ? "border-violet-400/70 bg-violet-500/25 text-white"
                    : "border-white/10 bg-white/5 text-gray-300 hover:border-violet-400/50 hover:text-white"}`}
                >
                  {episodeNumber}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : (
        <p className="mt-4 text-sm text-gray-400">Список серий пока не добавлен.</p>
      )}
    </aside>
  );
}
