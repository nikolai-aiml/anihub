import { Link, type Path } from "react-router-dom";
import { AnimePoster } from "./AnimePoster";
import { ANIME_TYPE_LABELS, translateGenre, type AnimeListItem } from "../types";

interface AnimeCardProps {
  anime: AnimeListItem;
  catalogReturn?: Pick<Path, "pathname" | "search">;
  priority?: boolean;
}

export function AnimeCard({ anime, catalogReturn, priority }: AnimeCardProps) {
  const details = [
    anime.year,
    ANIME_TYPE_LABELS[anime.type],
    anime.episodes_total && anime.type !== "movie" ? `${anime.episodes_total} эп.` : null,
  ].filter(Boolean);

  return (
    <Link
      to={`/anime/${anime.id}`}
      state={catalogReturn ? { catalogReturn } : undefined}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="relative">
        <AnimePoster
          anime={anime}
          priority={priority}
          decorative
          className="aspect-[2/3]"
          imageClassName="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]"
        />
        {anime.rating > 0 && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-[#100e16]/90 px-2 py-1 text-xs font-semibold tabular-nums text-white ring-1 ring-white/15">
            <span aria-hidden="true" className="text-amber-300">★</span>
            <span className="sr-only">Рейтинг </span>{anime.rating.toFixed(1)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight text-white sm:text-base">
          {anime.title}
        </h3>
        <p className="text-xs leading-relaxed text-gray-400">{details.join(" · ")}</p>
        {anime.genres.length > 0 && (
          <p className="mt-auto truncate text-xs leading-relaxed text-violet-300">
            {anime.genres.slice(0, 2).map((genre) => translateGenre(genre.name)).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
