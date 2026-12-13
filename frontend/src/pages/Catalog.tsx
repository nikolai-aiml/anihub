import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ANIME_STATUS_LABELS, translateGenre } from "../types";
import { animeApi } from "../api/anime";
import { SearchIcon } from "../components/icons";
import { AnimeCard } from "../components/AnimeCard";
import { AnimeGridSkeleton } from "../components/AnimeCardSkeleton";
import { StaggerContainer, StaggerItem } from "../components/Stagger";
interface Filters {
  genre: string;
  year: string;
  status: string;
}

export function Catalog() {
  const [params, setParams] = useSearchParams();
  const search = (params.get("q") ?? "").trim().slice(0, 255);
  const sortParam = params.get("sort");
  const sort = sortParam === "year" || sortParam === "title" || sortParam === "created_at" ? sortParam : "rating";
  const pageParam = Number(params.get("page") ?? 1);
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const year = Number(params.get("year"));
  const status = params.get("status") ?? "";
  const filters: Filters = {
    genre: (params.get("genre") ?? "").slice(0, 50),
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? String(year) : "",
    status: Object.hasOwn(ANIME_STATUS_LABELS, status) ? status : "",
  };

  const updateCatalog = (
    nextSearch: string, nextSort: string, nextPage = 1, nextFilters = filters
  ) => {
    const next = new URLSearchParams();
    if (nextSearch) next.set("q", nextSearch);
    if (nextSort !== "rating") next.set("sort", nextSort);
    for (const [name, value] of Object.entries(nextFilters)) {
      if (value) next.set(name, value);
    }
    if (nextPage !== 1) next.set("page", String(nextPage));
    setParams(next);
  };

  return (
    <CatalogResults
      key={search}
      search={search}
      sort={sort}
      page={page}
      filters={filters}
      updateCatalog={updateCatalog}
    />
  );
}

interface CatalogResultsProps {
  search: string;
  sort: string;
  page: number;
  filters: Filters;
  updateCatalog: (search: string, sort: string, page?: number, filters?: Filters) => void;
}

function CatalogResults({ search, sort, page, filters, updateCatalog }: CatalogResultsProps) {
  const [searchInput, setSearchInput] = useState(search);
  const [params] = useSearchParams();
  const catalogReturn = { pathname: "/catalog", search: params.toString() };

  const { data: filterOptions, isError: filtersFailed } = useQuery({
    queryKey: ["anime-filters"],
    queryFn: animeApi.filters,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["anime-list", page, search, sort, filters],
    queryFn: () =>
      animeApi.list({
        page, size: 20, search: search || undefined, sort,
        order: sort === "title" ? "asc" : "desc",
        genre: filters.genre || undefined,
        year: filters.year ? Number(filters.year) : undefined,
        status: filters.status || undefined,
      }),
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    updateCatalog(searchInput.trim().slice(0, 255), sort);
  };

  const changeFilter = (key: keyof Filters, value: string) => {
    updateCatalog(search, sort, 1, { ...filters, [key]: value });
  };

  return (
    <div className="page-shell">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2 sm:mb-5">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Каталог</h1>
        {data && <p className="text-sm tabular-nums text-muted" role="status">Найдено {data.total}</p>}
      </header>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-border bg-surface p-2.5 sm:grid-cols-4 sm:p-3 lg:grid-cols-[minmax(12rem,1.8fr)_repeat(4,minmax(0,1fr))]">
        <form onSubmit={handleSearch} className="col-span-2 flex min-w-0 items-center rounded-lg border border-border bg-navigation focus-within:border-primary sm:col-span-4 lg:col-span-1">
          <button type="submit" className="grid h-10 w-9 shrink-0 place-items-center rounded-lg text-muted hover:text-white" aria-label="Найти">
            <SearchIcon className="h-4 w-4" />
          </button>
          <input
            type="search"
            className="w-full min-w-0 bg-transparent py-2 pr-2 text-sm text-white outline-none placeholder:text-muted focus-visible:outline-none"
            maxLength={255}
            aria-label="Поиск по названию"
            placeholder="Поиск по названию"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </form>

        <select className="input" value={sort} aria-label="Сортировка" onChange={(e) => updateCatalog(search, e.target.value)}>
          <option value="rating">По рейтингу</option>
          <option value="created_at">Недавно добавленные</option>
          <option value="year">По году</option>
          <option value="title">По названию</option>
        </select>
        <select
          className="input" aria-label="Жанр" value={filters.genre}
          disabled={!filterOptions}
          onChange={(event) => changeFilter("genre", event.target.value)}
        >
          <option value="">Все жанры</option>
          {filters.genre && !filterOptions?.genres.some((genre) => genre.slug === filters.genre) && (
            <option value={filters.genre}>{translateGenre(filters.genre)}</option>
          )}
          {filterOptions?.genres.map((genre) => (
            <option key={genre.id} value={genre.slug}>{translateGenre(genre.slug)}</option>
          ))}
        </select>
        <select
          className="input" aria-label="Год выпуска" value={filters.year}
          disabled={!filterOptions}
          onChange={(event) => changeFilter("year", event.target.value)}
        >
          <option value="">Все годы</option>
          {filters.year && !filterOptions?.years.includes(Number(filters.year)) && (
            <option value={filters.year}>{filters.year}</option>
          )}
          {filterOptions?.years.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
        <select
          className="input" aria-label="Статус" value={filters.status}
          onChange={(event) => changeFilter("status", event.target.value)}
        >
          <option value="">Все статусы</option>
          {Object.entries(ANIME_STATUS_LABELS).map(([status, label]) => (
            <option key={status} value={status}>{label}</option>
          ))}
        </select>
        {Object.values(filters).some(Boolean) && (
          <button type="button" className="col-span-2 justify-self-start rounded-lg px-2 py-1 text-xs font-medium text-primary hover:underline sm:col-span-4 lg:col-span-5" onClick={() =>
            updateCatalog(search, sort, 1, { genre: "", year: "", status: "" })
          }>
            Сбросить фильтры
          </button>
        )}
      </div>
      {filtersFailed && <p role="status" className="mb-4 text-muted">Жанры и годы временно недоступны.</p>}

      {isLoading && <AnimeGridSkeleton count={20} />}
      {error && (
        <div className="text-red-400 text-center py-12">Ошибка загрузки</div>
      )}

      {data && data.items.length === 0 && (
        <div className="text-center py-12 text-muted">Ничего не найдено</div>
      )}

      {data && data.items.length > 0 && (
        <>
            <StaggerContainer className="catalog-grid">
              {data.items.map((anime, index) => (
                <StaggerItem key={anime.id}>
                  <AnimeCard anime={anime} catalogReturn={catalogReturn} priority={index < 4} />
                </StaggerItem>
              ))}
            </StaggerContainer>

          {data.pages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button
                disabled={page === 1}
                onClick={() => updateCatalog(search, sort, page - 1)}
                className="btn-ghost"
              >
                Назад
              </button>
              <span className="text-sm text-muted">
                Страница {data.page} из {data.pages}
              </span>
              <button
                disabled={page === data.pages}
                onClick={() => updateCatalog(search, sort, page + 1)}
                className="btn-ghost"
              >
                Вперёд
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}