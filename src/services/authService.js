import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Global variable to store the refresh interval
let refreshInterval = null;

// Function to refresh tokens
const refreshTokens = async () => {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
      refreshToken,
    });

    const { accessToken, refreshToken: newRefreshToken } = response.data;

    // Update both tokens
    localStorage.setItem("authToken", accessToken);
    localStorage.setItem("refreshToken", newRefreshToken);

    console.log("Tokens refreshed successfully");
  } catch (error) {
    console.error("Token refresh failed:", error);
    // Stop the interval and logout on failure
    stopTokenRefresh();
    localStorage.removeItem("authToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.href = "/"; // Redirect to login
  }
};

// Function to start periodic token refresh (every 5 minutes)
export const startTokenRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
  // Refresh every 5 minutes (300,000 ms)
  refreshInterval = setInterval(refreshTokens, 60000);
};

// Function to stop periodic token refresh
export const stopTokenRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
};

// Request interceptor to add access token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh on 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await refreshTokens();

        // Retry the original request with new token
        const newToken = localStorage.getItem("authToken");
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const loginUser = async (email, password) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      email,
      password,
    });
    console.log("response :", response);

    const { accessToken, refreshToken, user } = response.data;
    localStorage.setItem("authToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    // Start periodic refresh after login
    startTokenRefresh();

    return { accessToken, refreshToken, user };
  } catch (error) {
    console.log("response :", error.response);
    throw error.response?.data || error.message;
  }
};

export const signupUser = async (name, email, password) => {
  try {
    const response = await axiosInstance.post("/auth/signup", {
      name,
      email,
      password,
    });

    const { accessToken, refreshToken, user } = response.data;
    localStorage.setItem("authToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    // Start periodic refresh after signup
    startTokenRefresh();

    return { accessToken, refreshToken, user };
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const logoutUser = () => {
  stopTokenRefresh();
  localStorage.removeItem("authToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};

export default axiosInstance;
