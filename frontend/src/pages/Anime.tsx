import { useParams, useLocation, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { animeApi } from "../api/anime";
import { favoritesApi } from "../api/favorites";
import { AnimePoster } from "../components/AnimePoster";
import { Loader } from "../components/Loader";
import { HeartIcon } from "../components/icons";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { LibraryButton } from "../components/LibraryButton";
import { useRating } from "../hooks/useRating";
import { StarRating } from "../components/StarRating";
import { useState } from "react";
import { reviewsApi } from "../api/reviews";
import { ReviewCard } from "../components/ReviewCard";
import { ReviewForm } from "../components/ReviewForm";
import type { Review } from "../types";
import { animeDescription } from "./animeDescriptions";
import { ANIME_STATUS_LABELS, ANIME_TYPE_LABELS, translateGenre } from "../types";

export function Anime() {
  const { id } = useParams<{ id: string }>();
  const animeId = Number(id);
  const { state } = useLocation();
  const catalogReturn = state?.catalogReturn ?? "/catalog";
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const {
    summary: rating,
    isPending: ratingPending,
    rate: handleRate,
    remove: handleRemoveRating,
  } = useRating(animeId);

  // Отзывы
  const [reviewSort, setReviewSort] = useState<"new" | "popular">("new");
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", animeId, reviewSort],
    queryFn: () => reviewsApi.list(animeId, reviewSort),
    enabled: !isNaN(animeId),
  });

  const myReview = reviews.find((r) => r.is_own);
  const otherReviews = reviews.filter((r) => !r.is_own);

  // Аниме
  const { data: anime, isLoading, error } = useQuery({
    queryKey: ["anime", animeId],
    queryFn: () => animeApi.getById(animeId),
    enabled: !isNaN(animeId),
  });

  // Избранное
  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.list(),
    enabled: !!user,
  });

  const isFavorite = favorites.some((f) => f.anime_id === animeId);

  // Добавить
  const addMutation = useMutation({
    mutationFn: () => favoritesApi.add(animeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      showToast("Добавлено в избранное", "success");
    },
    onError: (err: any) => {
      showToast(err.response?.data?.detail || "Ошибка", "error");
    },
  });

  // Удалить
  const removeMutation = useMutation({
    mutationFn: () => favoritesApi.remove(animeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      showToast("Удалено из избранного", "success");
    },
    onError: (err: any) => {
      showToast(err.response?.data?.detail || "Ошибка", "error");
    },
  });

  const handleFavoriteToggle = () => {
    if (!user) {
      showToast("Войдите, чтобы добавить в избранное", "info");
      return;
    }
    if (isFavorite) {
      removeMutation.mutate();
    } else {
      addMutation.mutate();
    }
  };

  if (isLoading) return <Loader />;

  if (error || !anime) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted mb-4">Аниме не найдено</p>
        <Link to={catalogReturn} className="btn-primary inline-block">
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const description = animeDescription(anime.title, anime.description);
  const average = rating && rating.count > 0 ? rating.average : anime.rating;
  const ratingCount = rating && rating.count > 0 ? rating.count : anime.rating_count;
  const facts = [
    { label: "Студия", value: anime.studio },
    { label: "Серий", value: anime.type === "movie" ? null : anime.episodes_total },
    { label: anime.type === "movie" ? "Длительность" : "Серия", value: anime.duration_minutes ? `${anime.duration_minutes} мин` : null },
  ].filter((fact) => fact.value);

  return (
    <div className="page-shell">
      <Link to={catalogReturn} className="mb-5 inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white">
        <span aria-hidden="true">←</span> Назад в каталог
      </Link>

      <section
        className="grid items-start gap-6 rounded-[1.25rem] border border-border bg-surface bg-[radial-gradient(ellipse_at_top_right,rgba(151,117,250,0.15),transparent_65%)] p-4 sm:p-6 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] lg:gap-10 lg:p-8"
        aria-labelledby="anime-title"
      >
        <AnimePoster anime={anime} priority className="mx-auto aspect-[2/3] w-full max-w-[15rem] rounded-xl shadow-lg shadow-black/30 md:max-w-none" />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-gray-300">
            {anime.year && <span>{anime.year}</span>}
            <span>{ANIME_TYPE_LABELS[anime.type]}</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-violet-100">
              {ANIME_STATUS_LABELS[anime.status]}
            </span>
          </div>
          <h1 id="anime-title" className="mt-3 break-words text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {anime.title}
          </h1>
          {anime.title_en && anime.title_en !== anime.title && (
            <p className="mt-2 text-base text-gray-400">{anime.title_en}</p>
          )}
          {anime.title_jp && anime.title_jp !== anime.title && (
            <p className="mt-1 text-sm text-gray-400" lang="ja">{anime.title_jp}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {average > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-amber-200">
                <span aria-hidden="true">★</span>
                <span className="sr-only">Рейтинг </span>{average.toFixed(1)}
                <span className="text-xs font-normal text-amber-100/70">({ratingCount})</span>
              </span>
            )}
            {anime.genres.map((genre) => (
              <Link
                key={genre.id}
                to={`/catalog?genre=${encodeURIComponent(genre.slug)}`}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-200 transition-colors hover:border-primary hover:text-white"
              >
                {translateGenre(genre.name)}
              </Link>
            ))}
          </div>

          {description && (
            <div className="mt-6">
              <h2 className="mb-2 text-base font-semibold">О сюжете</h2>
              <p className="max-w-[65ch] whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-base">{description}</p>
            </div>
          )}

          {facts.length > 0 && (
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-4 text-sm">
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-gray-400">{label}</dt>
                  <dd className="mt-0.5 font-medium text-gray-100">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={`/watch/${anime.id}`} className="btn-primary">
              <span aria-hidden="true">▶</span> {anime.type === "movie" ? "Смотреть" : "Сезоны и серии"}
            </Link>
            <LibraryButton animeId={animeId} />
            <button
              type="button"
              onClick={handleFavoriteToggle}
              disabled={addMutation.isPending || removeMutation.isPending}
              aria-pressed={isFavorite}
              className={`glass-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium hover:bg-primary/25 ${isFavorite ? "text-accent" : ""}`}
            >
              <HeartIcon className="h-5 w-5" filled={isFavorite} />
              {isFavorite ? "В избранном" : "В избранное"}
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-4xl rounded-xl border border-white/10 bg-surface p-4 sm:p-6">
        <h2 className="mb-3 text-base font-semibold">Ваша оценка</h2>
        {user ? (
          <StarRating
            value={rating?.user_rating ?? null}
            onChange={handleRate}
            onRemove={handleRemoveRating}
            disabled={ratingPending}
            size="lg"
          />
        ) : (
          <Link to="/login" className="text-sm text-violet-300 hover:underline">Войти, чтобы оценить</Link>
        )}
      </div>

      <section className="mx-auto mt-10 max-w-4xl border-t border-white/10 pt-8" aria-labelledby="anime-reviews">
        <h2 id="anime-reviews" className="text-2xl font-bold font-display mb-6">
          Отзывы
          {reviews.length > 0 && (
            <span className="text-muted text-base font-normal ml-2">
              ({reviews.length})
            </span>
          )}
        </h2>

        {/* Форма — только для авторизованных */}
        {user && !myReview && !editingReview && (
          <div className="mb-6">
            <ReviewForm animeId={animeId} />
          </div>
        )}

        {/* Редактирование своего отзыва */}
        {user && editingReview && (
          <div className="mb-6">
            <ReviewForm
              animeId={animeId}
              editingReview={editingReview}
              onCancelEdit={() => setEditingReview(null)}
            />
          </div>
        )}

        {/* Сортировка */}
        {reviews.length > 1 && (
          <div className="flex gap-2 mb-4">
            {(["new", "popular"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setReviewSort(s)}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${
                    reviewSort === s
                      ? "bg-primary/20 text-primary border border-primary/40"
                      : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
                  }
                `}
              >
                {s === "new" ? "Новые" : "Популярные"}
              </button>
            ))}
          </div>
        )}

        {/* Список отзывов */}
        {reviews.length === 0 && (
          <div className="text-center py-12 text-muted">
            Пока нет отзывов. Будь первым!
          </div>
        )}

        <div className="space-y-4">
          {myReview && (
            <ReviewCard
              review={myReview}
              onEdit={(r) => setEditingReview(r)}
            />
          )}
          {otherReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>
    </div>
  );
}
