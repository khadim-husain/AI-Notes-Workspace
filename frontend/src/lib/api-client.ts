import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

console.log('🔌 API Client Initialized with URL:', API_URL);

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Add request interceptor for tokens if needed
apiClient.interceptors.request.use(
  (config) => {
    let token = null;
    if (typeof window !== "undefined") {
      const authData = localStorage.getItem("peblo-auth");
      if (authData) {
        try {
          const parsed = JSON.parse(authData);
          token = parsed.state?.token;
        } catch (e) {
          console.error("Failed to parse auth data", e);
        }
      }
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors (but not for refresh/login endpoints)
    const isAuthUrl = originalRequest.url?.includes('/auth/refresh') || originalRequest.url?.includes('/auth/login');
    
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthUrl) {
      originalRequest._retry = true;
      try {
        // Use a clean axios instance to avoid interceptors loop
        const response = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        const { accessToken } = response.data.data;

        // Update token in store state manually from localStorage
        const authData = localStorage.getItem("peblo-auth");
        if (authData) {
          const parsed = JSON.parse(authData);
          parsed.state.token = accessToken;
          localStorage.setItem("peblo-auth", JSON.stringify(parsed));
        }

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear auth and redirect to login
        localStorage.removeItem("peblo-auth");
        if (typeof window !== "undefined" && !window.location.pathname.includes('/login')) {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    if (error.message === 'Network Error') {
      console.error('❌ Network Error detected! Possible causes: Backend down, CORS issues, or incorrect API URL:', API_URL);
    }
    
    const backendMessage = error.response?.data?.message;
    const message = backendMessage || error.message || "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);
