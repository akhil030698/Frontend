import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const loginUser = async (email, password) => {
  try {
    const response = await axiosInstance.post(`${API_BASE_URL}auth/login`, {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    console.log("error: ", error);
    throw error.response?.data || error.message;
  }
};

export const signupUser = async (name, email, password) => {
  try {
    const response = await axiosInstance.post(`${API_BASE_URL}auth/signup`, {
      name,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    console.log("error: ", error);
    throw error.response?.data || error.message;
  }
};

export default axiosInstance;