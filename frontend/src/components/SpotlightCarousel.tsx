import { useEffect, useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { AnimePoster } from "./AnimePoster";
import { ArrowRightIcon } from "./icons";
import { ANIME_TYPE_LABELS, translateGenre, type AnimeListItem } from "../types";

interface SpotlightCarouselProps {
  label: string;
  anime: AnimeListItem[];
  viewAllLink: string;
  autoPlayInterval?: number;
}

export function SpotlightCarousel({
  label, anime, viewAllLink, autoPlayInterval = 7000,
}: SpotlightCarouselProps) {
  const titleId = useId();
  const slideId = useId();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();
  const count = anime.length;
  const autoPlay = count > 1 && !paused && !hovering && !focused && !reducedMotion;

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => setIndex((previous) => (previous + 1) % count), autoPlayInterval);
    return () => window.clearTimeout(timer);
  }, [index, autoPlay, autoPlayInterval, count]);

  if (count === 0) return null;
  const activeIndex = index % count;
  const current = anime[activeIndex];
  const details = [current.year, ANIME_TYPE_LABELS[current.type], current.episodes_total && current.type !== "movie" && `${current.episodes_total} эп.`]
    .filter(Boolean).join(" · ");

  const step = (direction: number) => setIndex((previous) => ((previous % count) + direction + count) % count);

  return (
    <section
      aria-labelledby={titleId}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="min-w-0"
    >
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2 sm:mb-4">
        <h2 id={titleId} className="section-title">{label}</h2>
        <Link to={viewAllLink} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          В каталог <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </header>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navigation">
        <div id={slideId} aria-live={autoPlay ? "off" : "polite"} className="relative isolate">
          <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
            <AnimePoster
              anime={current}
              decorative
              className="h-full w-full"
              imageClassName="scale-110 object-[60%_40%] blur-2xl brightness-[0.42]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navigation/65 via-navigation/75 to-navigation/90" />
          </div>

          <motion.div
            key={current.id}
            initial={reducedMotion ? false : { opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="spotlight-slide"
          >
            <AnimePoster
              anime={current}
              decorative
              className="spotlight-poster"
            />
            <div className="min-w-0 py-4 pr-3">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-gray-300 sm:text-sm">
                {current.rating > 0 && (
                  <span className="rounded-md bg-amber-300/10 px-2 py-1 font-semibold tabular-nums text-amber-200">
                    <span className="sr-only">Рейтинг </span><span aria-hidden="true">★ </span>{current.rating.toFixed(1)}
                  </span>
                )}
                <span>{details}</span>
              </div>
              <h3 className="line-clamp-3 text-lg font-bold leading-tight tracking-tight min-[380px]:text-xl sm:line-clamp-2 sm:text-2xl">{current.title}</h3>
              {current.genres.length > 0 && (
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-300 sm:text-sm">
                  {current.genres.slice(0, 3).map((genre) => translateGenre(genre.slug)).join(" · ")}
                </p>
              )}
              <Link to={`/anime/${current.id}`} className="btn-primary mt-3 min-h-8 gap-1.5 px-2.5 py-1.5 text-xs sm:mt-4 sm:min-h-10 sm:px-4 sm:text-sm">
                Об аниме <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-between gap-1 border-t border-white/10 bg-[#151420] px-2 py-2 sm:px-4">
            <div className="flex items-center gap-1">
              <button type="button" className="shelf-control" onClick={() => step(-1)} aria-label="Предыдущий слайд" aria-controls={slideId}>←</button>
              <button type="button" className="shelf-control" onClick={() => step(1)} aria-label="Следующий слайд" aria-controls={slideId}>→</button>
            </div>
            <div className="flex flex-wrap justify-center" aria-label="Выбор слайда">
              {anime.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Слайд ${position + 1}: ${item.title}`}
                  aria-current={position === activeIndex ? "true" : undefined}
                  aria-controls={slideId}
                  onClick={() => setIndex(position)}
                  className="grid h-8 w-5 place-items-center rounded "
                >
                  <span aria-hidden="true" className={`h-1.5 rounded-full transition-[width,background-color] ${position === activeIndex ? "w-3.5 bg-primary sm:w-5" : "w-1.5 bg-white/40 hover:bg-white/70"}`} />
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="hidden text-xs tabular-nums text-muted min-[380px]:inline">{activeIndex + 1} / {count}</span>
              {!reducedMotion && (
                <button
                  type="button"
                  className="shelf-control"
                  aria-label={paused ? "Возобновить автопрокрутку" : "Приостановить автопрокрутку"}
                  onClick={() => setPaused(!paused)}
                >
                  <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
