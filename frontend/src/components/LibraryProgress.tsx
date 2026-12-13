import { useLibraryProgress } from "../hooks/useLibrary";
import type { LibraryEntry } from "../types";

export function LibraryProgress({ entry, compact = false }: { entry: LibraryEntry; compact?: boolean }) {
  const mutation = useLibraryProgress(entry.anime_id);
  const watched = entry.episodes_watched;
  const total = entry.anime.episodes_total;
  const hasTotal = total != null && total > 0;
  const reachedEnd = hasTotal && watched >= total;
  const hasRecordedProgress = entry.status !== "completed" || watched > 0;
  const canTrack = entry.status === "planned" || entry.status === "watching";

  return (
    <div className={compact
      ? "mt-2 flex flex-wrap items-end gap-x-3 gap-y-2"
      : "mt-2 space-y-2 rounded-xl border border-border bg-surface p-3"}>
      <div className={compact ? "min-w-[7rem] flex-1 space-y-1.5" : "space-y-2"}>
        <p className="text-sm tabular-nums text-muted" aria-live="polite">
          {hasRecordedProgress
            ? (hasTotal ? `${watched} из ${total} серий` : `Серий отмечено: ${watched}`)
            : "Отмечено просмотренным"}
        </p>
        {hasTotal && hasRecordedProgress && (
          <progress
            className="progress-meter"
            aria-label={`Прогресс просмотра: ${entry.anime.title}`}
            value={Math.min(watched, total)}
            max={total}
          />
        )}
      </div>
      {canTrack && (
        reachedEnd ? (
          <button
            type="button"
            className={compact ? "btn-primary min-h-8 px-2.5 text-xs" : "btn-primary w-full"}
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ complete: true })}
          >
            Отметить просмотренным
          </button>
        ) : (
          <button
            type="button"
            className={compact ? "btn-ghost min-h-8 px-2.5 text-xs" : "btn-ghost w-full"}
            aria-label={`Отметить следующую серию: ${entry.anime.title}`}
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ episodesWatched: watched + 1 })}
          >
            +1 серия
          </button>
        )
      )}
    </div>
  );
}
