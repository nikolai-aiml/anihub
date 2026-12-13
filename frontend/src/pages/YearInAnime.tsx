import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { statisticsApi } from "../api/statistics";
import { Loader } from "../components/Loader";
import { TopGenres } from "../components/charts/TopGenres";
import { useAuth } from "../contexts/AuthContext";

export function YearInAnime() {
  const currentYear = new Date().getUTCFullYear();
  const { user } = useAuth();
  const joinedYear = user ? new Date(user.created_at).getUTCFullYear() : currentYear;
  const firstYear = Number.isFinite(joinedYear) ? Math.min(joinedYear, currentYear) : currentYear;
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index);
  const [year, setYear] = useState(currentYear);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["yearly-statistics", user?.id, year],
    queryFn: () => statisticsApi.getYear(year),
    enabled: !!user,
  });

  return (
    <div className="page-shell">
      <Link to="/statistics" className="text-sm text-primary hover:underline">
        ← Вся статистика
      </Link>
      <div className="mb-6 mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-display">Мой год в аниме</h1>
        <select
          className="input w-32" aria-label="Год статистики" value={year}
          onChange={(event) => setYear(Number(event.target.value))}
        >
          {years.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {isLoading && <Loader />}
      {isError && (
        <div role="alert">
          <p>Не удалось загрузить итоги года.</p>
          <button type="button" className="btn-ghost mt-3" onClick={() => refetch()}>Повторить</button>
        </div>
      )}
      {data && (
        <div className="space-y-6">
          <section className="glass rounded-2xl border border-primary/30 p-6">
            <h2 className="text-lg font-semibold">Впервые завершено за {data.year} год</h2>
            <p className="mt-2 text-4xl font-bold tabular-nums">{data.completed_count}</p>
            {data.completed_count === 0 && (
              <Link to="/library" className="mt-3 inline-block text-primary hover:underline">
                Открыть библиотеку
              </Link>
            )}
          </section>
          <div className="grid gap-6 lg:grid-cols-2">
            <TopGenres
              genres={data.top_genres}
              title="Жанры завершённых тайтлов"
              emptyMessage="Жанры появятся после завершения аниме из каталога с указанным жанром."
            />
            <section className="glass rounded-2xl border border-white/5 p-6">
              <h2 className="mb-4 text-lg font-bold font-display">Оценки 10/10</h2>
              {data.perfect_scores.length === 0 ? (
                <p className="text-sm text-muted">За этот год пока нет оценок 10/10.</p>
              ) : (
                <ul className="space-y-2">
                  {data.perfect_scores.map((anime) => (
                    <li key={anime.id}>
                      <Link to={`/anime/${anime.id}`} className="text-primary hover:underline">
                        {anime.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
