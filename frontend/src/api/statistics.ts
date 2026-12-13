import { apiClient } from "./client";
import type { UserStatistics, YearlyStatistics } from "../types";

export const statisticsApi = {
  async getYear(year: number): Promise<YearlyStatistics> {
    const response = await apiClient.get<YearlyStatistics>("/users/me/statistics/yearly", {
      params: { year },
    });
    return response.data;
  },

  async getMe(): Promise<UserStatistics> {
    const response = await apiClient.get<UserStatistics>(
      "/users/me/statistics"
    );
    return response.data;
  },
};