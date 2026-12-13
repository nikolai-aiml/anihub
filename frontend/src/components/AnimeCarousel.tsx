import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimeCard } from "./AnimeCard";
import { ArrowRightIcon } from "./icons";
import type { AnimeListItem } from "../types";

interface AnimeCarouselProps {
  title: string;
  anime: AnimeListItem[];
  viewAllLink?: string;
}

export function AnimeCarousel({ title, anime, viewAllLink }: AnimeCarouselProps) {
  const titleId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const update = () => {
      const left = track.scrollLeft > 2;
      const right = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
      setEdges((current) => current.left === left && current.right === right ? current : { left, right });
    };
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, [anime.length]);

  if (anime.length === 0) return null;

  const scroll = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="section-title">{title}</h2>
        <div className="flex items-center gap-1.5">
          {viewAllLink && (
            <Link to={viewAllLink} className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:mr-3">
              В каталог <ArrowRightIcon className="h-4 w-4" />
            </Link>
          )}
          {(edges.left || edges.right) && (
            <>
              <button type="button" className="shelf-control" disabled={!edges.left} onClick={() => scroll(-1)} aria-label={`Прокрутить «${title}» влево`}>←</button>
              <button type="button" className="shelf-control" disabled={!edges.right} onClick={() => scroll(1)} aria-label={`Прокрутить «${title}» вправо`}>→</button>
            </>
          )}
        </div>
      </div>
      <div ref={trackRef} className="flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto px-1 pb-3 pt-1 scrollbar-hide sm:gap-4">
        {anime.map((item) => (
          <div key={item.id} className="w-[45%] max-w-[12rem] shrink-0 snap-start sm:w-[27%] lg:w-[21%]">
            <AnimeCard anime={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
