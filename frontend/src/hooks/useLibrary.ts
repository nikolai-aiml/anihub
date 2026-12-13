import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { libraryApi } from "../api/library";
import { isAxiosError } from "axios";
import { useToast } from "../contexts/ToastContext";
import type { LibraryEntry } from "../types";

export function useLibrary() {
  return useQuery<LibraryEntry[]>({
    queryKey: ["library", "all"],
    queryFn: () => libraryApi.list(),
  });
}

export function useLibraryStats() {
  return useQuery({
    queryKey: ["library", "stats"],
    queryFn: () => libraryApi.stats(),
  });
}

type ProgressChange = { episodesWatched: number } | { complete: true };

export function useLibraryProgress(animeId: number) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (change: ProgressChange) =>
      "complete" in change
        ? libraryApi.updateStatus(animeId, "completed")
        : libraryApi.updateProgress(animeId, change.episodesWatched),
    onSuccess: async (entry) => {
      queryClient.setQueryData<LibraryEntry[]>(["library", "all"], (entries) =>
        entries?.map((item) => item.anime_id === animeId ? entry : item)
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["library"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["statistics"] }),
        queryClient.invalidateQueries({ queryKey: ["yearly-statistics"] }),
      ]);
    },
    onError: (error) => {
      const detail = isAxiosError(error) ? error.response?.data?.detail : undefined;
      showToast(typeof detail === "string" ? detail : "Не удалось сохранить прогресс", "error");
    },
  });
}
