import { useState, type FormEvent } from "react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Brand } from "./Brand";
import { MenuIcon, SearchIcon } from "./icons";
import { NotificationsDropdown } from "./NotificationsDropdown";

interface NavbarProps {
  onMenuClick: () => void;
  menuOpen: boolean;
}

export function Navbar({ onMenuClick, menuOpen }: NavbarProps) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const inCatalog = useMatch("/catalog");
  const [search, setSearch] = useState("");

  const searchCatalog = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = search.trim();
    navigate(value ? `/catalog?${new URLSearchParams({ q: value })}` : "/catalog");
    setSearch("");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur-md">
      <div className="mx-auto flex h-[3.75rem] max-w-[96rem] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3 lg:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Открыть меню"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface hover:text-white"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <Brand />
        </div>

        {!inCatalog && (
          <form role="search" aria-label="Поиск по AniHub" onSubmit={searchCatalog} className="hidden max-w-sm flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 focus-within:border-primary lg:flex">
            <button type="submit" className="grid h-9 w-8 shrink-0 place-items-center text-muted hover:text-white" aria-label="Найти в каталоге">
              <SearchIcon className="h-4 w-4" />
            </button>
            <input
              type="search"
              aria-label="Поиск аниме"
              placeholder="Поиск аниме"
              maxLength={255}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white outline-none placeholder:text-muted focus-visible:outline-none"
            />
          </form>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
          {user ? (
            <>
              <NotificationsDropdown />
              <Link to="/profile" aria-label={`Профиль: ${user.username}`} className="inline-flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-surface sm:px-2">
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-primary/20 text-sm font-bold text-primary">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-36 truncate text-sm font-medium sm:block">{user.username}</span>
              </Link>
            </>
          ) : !loading && (
            <>
              <Link to="/login" className="px-2 py-2 text-sm font-medium text-muted hover:text-white">Войти</Link>
              <Link to="/register" className="btn-primary min-h-9 px-2.5 text-xs sm:px-4 sm:text-sm">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
