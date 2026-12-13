
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);
  console.log("API Response:", data); // Log the response data for debugging
  if (!response.ok) {
    throw new Error(data?.message || data?.error ||"Something went wrong");
  }

  return data;
};

export default api;
