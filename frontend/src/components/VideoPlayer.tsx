import { useState } from "react";
import type { Episode } from "../types";

const VK_DOMAINS = new Set(["vk.com", "www.vk.com", "vkvideo.ru", "www.vkvideo.ru"]);

function videoSource(value?: string | null) {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value, window.location.origin);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return {
      src: url.href,
      embedded: url.protocol === "https:" && VK_DOMAINS.has(url.hostname) &&
        url.pathname === "/video_ext.php",
    };
  } catch {
    return null;
  }
}

interface VideoPlayerProps {
  episode?: Episode;
  title: string;
  checkingSource: boolean;
  sourceError: boolean;
}

export function VideoPlayer({ episode, title, checkingSource, sourceError }: VideoPlayerProps) {
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const source = videoSource(episode?.video_url);
  const unavailable = !source || playbackFailed;
  const message = checkingSource ? "Проверяем источник"
    : sourceError ? "Не удалось загрузить источник"
    : playbackFailed ? "Видео сейчас недоступно"
    : "Видео пока не добавлено";

  return (
    <div className="relative grid aspect-video min-h-[10rem] w-full place-items-center overflow-hidden rounded-2xl border border-white/10 bg-[#120f1a] bg-[radial-gradient(ellipse_at_center,rgba(107,62,167,0.28),transparent_72%)]">
      {unavailable ? (
        <div className="px-4 text-center" role="status">
          <div aria-hidden="true" className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full border border-violet-300/25 bg-violet-400/10 text-violet-200 sm:h-16 sm:w-16">
            <span className="pl-0.5 text-xl">▶</span>
          </div>
          <p className="text-sm font-semibold text-white sm:text-base">{message}</p>
        </div>
      ) : source.embedded ? (
        <iframe
          src={source.src}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video
          src={source.src}
          controls
          playsInline
          preload="metadata"
          poster={episode?.thumbnail_url || undefined}
          aria-label={title}
          className="absolute inset-0 h-full w-full bg-black"
          onError={() => setPlaybackFailed(true)}
        >
          Ваш браузер не поддерживает встроенное видео.
        </video>
      )}
    </div>
  );
}
