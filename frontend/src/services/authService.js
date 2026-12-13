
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

const authService = {
  register,
  login
 
};



export default authService;
