import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { Brand } from "./Brand";
import { HomeIcon, CompassIcon, CloseIcon } from "./icons";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const discovery = [
  { to: "/", label: "Главная", icon: HomeIcon },
  { to: "/catalog", label: "Каталог", icon: CompassIcon },
];

function SidebarLinks({
  items, onNavigate,
}: { items: typeof discovery; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {items.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${isActive
                ? "bg-primary/15 text-primary"
                : "text-muted hover:bg-white/5 hover:text-white"}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />}
                <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function SidebarContents({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-[3.75rem] shrink-0 items-center justify-between border-b border-border px-4 lg:px-5">
        <Brand onClick={onClose} />
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Закрыть меню" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-white">
            <CloseIcon className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav aria-label="Основная навигация" className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3 lg:px-4 lg:py-5">
        <SidebarLinks items={discovery} onNavigate={onClose} />
      </nav>
    </div>
  );
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }

    const desktop = window.matchMedia("(min-width: 1024px)");
    if (desktop.matches) {
      onClose();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      document.body.style.overflow = overflow;
      if (dialog.open) dialog.close();
    };
  }, [isOpen, onClose]);

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh flex-col self-start border-r border-border bg-navigation lg:flex">
        <SidebarContents />
      </aside>
      <dialog
        id="mobile-navigation"
        ref={dialogRef}
        aria-label="Меню AniHub"
        onCancel={onClose}
        onClick={(event) => {
          if (event.currentTarget === event.target) {
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX > bounds.right || event.clientY > bounds.bottom) onClose();
          }
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(18rem,88vw)] max-w-none flex-col overflow-hidden bg-navigation p-0 text-white backdrop:bg-black/65 open:flex"
      >
        <SidebarContents onClose={onClose} />
      </dialog>
    </>
  );
}
