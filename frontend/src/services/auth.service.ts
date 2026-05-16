import { apiClient } from "@/lib/api-client";
import type { User, LoginCredentials, SignupCredentials, ApiResponse } from "@/types";

export const authService = {
  mapUser(user: any): User {
    return {
      ...user,
      name: user.username || `${user.firstName} ${user.lastName}`,
      role: user.role?.toLowerCase() as any || "user",
      plan: "free",
      createdAt: user.createdAt || new Date().toISOString(),
      preferences: {
        theme: "system",
        sidebarCollapsed: false,
        defaultView: "grid",
        aiEnabled: true,
        notificationsEnabled: true,
      }
    };
  },

  async login(
    credentials: LoginCredentials
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await apiClient.post("/auth/login", {
      email: credentials.email,
      password: credentials.password,
    });
    
    const { user, accessToken } = (response as any).data;
    const mappedUser = this.mapUser(user);

    if (typeof window !== "undefined") {
      localStorage.setItem("auth-token", accessToken);
    }

    return {
      ...response,
      data: { user: mappedUser, token: accessToken },
    } as any;
  },

  async signup(
    credentials: SignupCredentials
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const nameParts = credentials.name.trim().split(" ");
    const firstName = nameParts[0] || "User";
    const lastName = nameParts.slice(1).join(" ") || "Peblo";
    const username = credentials.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_") + Math.floor(Math.random() * 1000);

    const response = await apiClient.post("/auth/signup", {
      email: credentials.email,
      username,
      password: credentials.password,
      firstName,
      lastName,
    });

    const { user, accessToken } = (response as any).data;
    const mappedUser = this.mapUser(user);
    
    if (typeof window !== "undefined" && accessToken) {
      localStorage.setItem("auth-token", accessToken);
    }

    return {
      ...response,
      data: { user: mappedUser, token: accessToken },
    } as any;
  },

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return apiClient.post("/auth/forgot-password", { email });
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth-token");
      }
    }
  },

  async getMe(): Promise<ApiResponse<User>> {
    const response = await apiClient.get("/auth/me");
    const { user } = (response as any).data;
    
    return {
      ...response,
      data: this.mapUser(user),
    } as any;
  },

  async updateProfile(
    updates: Partial<User>
  ): Promise<ApiResponse<User>> {
    const response = await apiClient.patch("/users/profile", updates);
    return response as any;
  },

  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse<null>> {
    return apiClient.post("/auth/change-password", { currentPassword, newPassword });
  },
};
