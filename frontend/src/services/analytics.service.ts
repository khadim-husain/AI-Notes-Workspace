import { apiClient } from "@/lib/api-client";
import type { Analytics, ApiResponse } from "@/types";

export const analyticsService = {
  async getDashboardStats(): Promise<ApiResponse<Analytics>> {
    const response = await apiClient.get("/analytics/dashboard");
    const data = (response as any).data;

    const mappedData: Analytics = {
      totalNotes: data.totalNotes || 0,
      totalWords: data.totalWords || 0,
      totalAIRequests: data.totalAIRequests || 0,
      favoritesCount: data.favoritesCount || 0,
      archivedCount: data.archivedCount || 0,
      publicNotesCount: data.publicNotesCount || 0,
      productivityScore: data.productivityScore || 0,
      weeklyStats: data.weeklyStats || [],
      dailyActivity: data.dailyActivity || [],
      topTags: data.topTags || [],
      recentActivity: data.recentActivity || [],
    };

    return {
      ...response,
      data: mappedData,
    } as any;
  },

  async getAIUsageStats(): Promise<ApiResponse<any>> {
    const response = await apiClient.get("/analytics/ai");
    return response as any;
  },

  async getProductivityScore(): Promise<ApiResponse<number>> {
    const response = await apiClient.get("/analytics/dashboard");
    return {
      ...response,
      data: (response as any).data.productivityScore || 0,
    } as any;
  },
};
