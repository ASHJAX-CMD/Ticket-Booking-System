
import { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore authentication when the application starts
  useEffect(() => {
    const restoreUser = async () => {
      try {
        const response = await authService.getUser();
        setUser(response.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreUser();
  }, []);

  const register = async (userData) => {
    try {
      setLoading(true);

      const response = await authService.register(userData);

      setUser(response.user);

      return response;
    } finally {
      setLoading(false);
    }
  };

  

  const login = async (credentials) => {
    try {
      setLoading(true);

      const response = await authService.login(credentials);
   
      setUser(response.user);

      return response;
    } finally {
      setLoading(false);
    }
  };



const logout = () => {
  setUser(null);
};
  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
