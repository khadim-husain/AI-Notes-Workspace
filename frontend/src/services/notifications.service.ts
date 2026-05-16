import { apiClient } from "@/lib/api-client";
import type { Notification, ApiResponse } from "@/types";

export const notificationsService = {
  async getNotifications(): Promise<ApiResponse<Notification[]>> {
    const response = await apiClient.get("/notifications");
    return response as any;
  },

  async markAsRead(id: string): Promise<ApiResponse<Notification>> {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response as any;
  },

  async markAllAsRead(): Promise<ApiResponse<null>> {
    const response = await apiClient.patch("/notifications/read-all");
    return response as any;
  },
};
