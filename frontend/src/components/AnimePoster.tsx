import { useState } from "react";
import { animePosterSources } from "../lib/animePosters";
import type { AnimeListItem } from "../types";

type PosterAnime = Pick<AnimeListItem, "title" | "title_en" | "poster_url">;

interface AnimePosterProps {
  anime: PosterAnime;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  decorative?: boolean;
}

export function AnimePoster({
  anime, className = "", imageClassName = "", priority = false, decorative = false,
}: AnimePosterProps) {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const source = animePosterSources(anime).find((url) => !failedUrls.includes(url));

  return (
    <div className={`relative overflow-hidden bg-[#1a1725] ${className}`} aria-hidden={decorative || undefined}>
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/20 via-[#1a1725] to-accent/10 p-4 text-center">
        <span className="max-w-[14ch] text-sm font-semibold text-white/75 sm:text-base">
          {anime.title}
        </span>
      </div>
      {source && (
        <img
          key={source}
          src={source}
          alt={decorative ? "" : `Постер «${anime.title}»`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
          onError={() => setFailedUrls((urls) => [...urls, source])}
        />
      )}
    </div>
  );
}
