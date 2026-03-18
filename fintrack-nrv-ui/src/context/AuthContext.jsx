import { TOKEN_KEY } from "@/constants/storageKeys";
import { createContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import instance from "../config/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const isTokenExpired = (token) => {
    if (!token) return true;

    try {
      const decoded = jwtDecode(token);

      // exp is in seconds → convert to ms
      return decoded.exp * 1000 < Date.now();
    } catch (err) {
      return true; // invalid token = treat as expired
    }
  };

  useEffect(() => {
    // Reading token and cheking expiry
    const storedToken = localStorage.getItem(TOKEN_KEY);

    if (!storedToken) return;

    // Checking if the token is not expired
    const expiredToken = isTokenExpired(storedToken);

    if (expiredToken) {
      logout();
      return;
    }

    setToken(storedToken);

    // Fetching User if valid token
    async function fetchUser() {
      try {
        const response = await instance.get("/api/users/me");
        setUser(response.data);
      } catch (error) {
        logout();
      }
    }

    fetchUser();
  }, []);

  async function login(username, password) {
    const loginData = {
      email: username,
      password: password,
    };

    // calling auth/login
    const loginRes = await instance.post("/api/auth/login", loginData);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);

    // calling users/me
    try {
      const userRes = await instance.get("/api/users/me");

      setUser(res.data);
    } catch (error) {
      logout();
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  const isAuthenticated = !!token; // !! converts to boolean

  return (
    <AuthContext.Provider
      value={{ token, user, login, logout, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
}
