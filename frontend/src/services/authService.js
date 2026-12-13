
import api from "./api";

const register = async (userData) => {
  return api("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

const login = async (credentials) => {
  return api("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

const logout = async () => {
  return api("/auth/logout", {
    method: "POST",
  });
};

const getUser = async () => {
  return api("/auth/user", {
    method: "GET",
  });
};

const authService = {
  register,
  login,
  logout,
  getUser
};



export default authService;
