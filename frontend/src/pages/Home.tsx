import type { PointerEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { AnimePoster } from "../components/AnimePoster";
import { LibraryProgress } from "../components/LibraryProgress";
import { SpotlightCarousel } from "../components/SpotlightCarousel";
import { Loader } from "../components/Loader";
import { ArrowRightIcon, BookIcon } from "../components/icons";
import { useLibrary } from "../hooks/useLibrary";
import { animeApi } from "../api/anime";

const petals = [
  { left: "7%", delay: "-5s", duration: "12s" },
  { left: "21%", delay: "-9s", duration: "18s" },
  { left: "44%", delay: "-7s", duration: "13s" },
  { left: "58%", delay: "-3s", duration: "16s" },
  { left: "68%", delay: "-11s", duration: "15s" },
  { left: "78%", delay: "-2s", duration: "12s" },
  { left: "85%", delay: "-8s", duration: "17s" },
  { left: "93%", delay: "-5s", duration: "14s" },
];

function scatterPetals(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  for (const petal of event.currentTarget.querySelectorAll<HTMLElement>(".home-petal")) {
    if (petal.getAnimations().some((animation) => animation.id === "scatter")) continue;
    const rect = petal.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - event.clientX;
    const dy = rect.top + rect.height / 2 - event.clientY;
    const distance = Math.hypot(dx, dy);
    if (distance > 110) continue;

    const angle = distance < 1 ? Math.random() * Math.PI * 2 : Math.atan2(dy, dx);
    const push = 30 + (110 - distance) * 0.8;
    petal.animate([
      { translate: "0 0" },
      { translate: `${Math.cos(angle) * push}px ${Math.sin(angle) * push}px`, offset: 0.26 },
      { translate: "0 0" },
    ], { id: "scatter", duration: 1050, easing: "ease-out" });
  }
}

function CatalogHero({ signedIn }: { signedIn: boolean }) {
  return (
    <section onPointerMove={scatterPetals} className="home-hero relative isolate flex min-h-[25rem] items-end overflow-hidden rounded-2xl border border-white/10 bg-navigation sm:min-h-[28rem] sm:items-center lg:min-h-[32rem]" aria-labelledby="home-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <img className="home-wallpaper h-full w-full object-cover" src="/home-sakura-evening.webp" alt="" fetchPriority="high" />
        <div className="home-shade absolute inset-0" />
        <div className="home-lantern-glow absolute inset-0" />
        {petals.map(({ left, delay, duration }) => (
          <span key={left} className="home-petal" style={{ left, animationDelay: delay, animationDuration: duration }} />
        ))}
        <div className="home-fireflies absolute inset-0" />
      </div>

      <div className="w-full px-5 pb-7 pt-32 sm:px-8 sm:py-12 lg:px-11">
        <h1 id="home-title" className="max-w-[13ch] text-[clamp(2rem,4.4vw,4.2rem)] font-bold leading-[1.07] tracking-[-0.06em] text-white">
          Найди своё следующее аниме
        </h1>
        <p className="mt-3 max-w-[33ch] text-sm leading-6 text-gray-200 sm:mt-4 sm:text-base">
          Выбирай, что посмотреть, и следи за прогрессом в своей библиотеке.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7">
          <Link to="/catalog" className="btn-primary gap-2">
            Открыть каталог <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link to={signedIn ? "/library" : "/register"} className="btn-ghost border-white/20 bg-navigation/75">
            {signedIn ? "Моя библиотека" : "Создать аккаунт"}
          </Link>
        </div>
      </div>
    </section>
  );
}

function WatchingNow() {
  const { data: library = [], isLoading: libraryLoading, isError: libraryError } = useLibrary();
  const watching = library
    .filter((entry) => entry.status === "watching")
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .slice(0, 5);

  return (
    <section aria-labelledby="watching-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="watching-title" className="section-title">Смотрю сейчас</h2>
        <Link to="/library" className="text-sm font-medium text-primary hover:underline">Моя библиотека</Link>
      </div>
      {libraryLoading ? <Loader /> : libraryError ? (
        <p role="alert" className="text-muted">Не удалось загрузить прогресс.</p>
      ) : watching.length > 0 ? (
        <div className="grid gap-3 min-[900px]:grid-cols-2">
          {watching.map((entry) => (
            <article key={entry.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-3 sm:gap-4 sm:p-4">
              <AnimePoster anime={entry.anime} decorative className="aspect-[2/3] w-14 shrink-0 rounded-lg sm:w-16" />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold sm:text-base">
                  <Link to={`/anime/${entry.anime_id}`} className="line-clamp-2 hover:text-primary">
                    {entry.anime.title}
                  </Link>
                </h3>
                <LibraryProgress entry={entry} compact />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
          <BookIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm leading-6 text-muted">Добавь тайтл со статусом «Смотрю», чтобы видеть здесь прогресс по сериям.</p>
        </div>
      )}
    </section>
  );
}

export function Home() {
  const { user, loading } = useAuth();
  const { data: spotlight, isLoading, isError, refetch } = useQuery({
    queryKey: ["spotlight"],
    queryFn: animeApi.spotlight,
  });

  return (
    <div className="page-shell space-y-8 sm:space-y-10">
      <CatalogHero signedIn={!!user} />
      {!loading && user && <WatchingNow />}
      {isLoading && <Loader />}
      {isError && (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4" role="status">
          <p className="text-sm text-muted">Подборки пока не загрузились.</p>
          <button type="button" className="btn-ghost" onClick={() => refetch()}>Повторить</button>
        </div>
      )}
      {spotlight && (
        <div className="home-spotlights">
          <SpotlightCarousel label="Популярное" anime={spotlight.top_month} viewAllLink="/catalog?sort=rating" />
          <SpotlightCarousel label="Недавние релизы" anime={spotlight.new_season} viewAllLink="/catalog?sort=year" autoPlayInterval={8500} />
        </div>
      )}
    </div>
  );
}
