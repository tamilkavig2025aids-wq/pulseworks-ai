import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import backendApi from "../services/backendApi";
import socket from "../services/socket";

const AuthContext = createContext(null);

function getUser(response) {
  const user =
    response?.data?.data?.user ||
    response?.data?.data ||
    response?.data?.user ||
    null;

  if (!user) return null;

  return {
    ...user,
    _id: user._id || user.id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    try {
      const response = await backendApi.get("/auth/me");
      const currentUser = getUser(response);
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  // Connect Socket.IO only when the user is authenticated
  useEffect(() => {
    if (user) {
      socket.connect();

      return () => {
        socket.disconnect();
      };
    }

    socket.disconnect();
  }, [user]);

  async function login(email, password) {
    const response = await backendApi.post("/auth/login", {
      email,
      password,
    });

    const loggedInUser = getUser(response);

    if (loggedInUser) {
      setUser(loggedInUser);
    } else {
      await refreshUser();
    }

    return response.data;
  }

  async function register(name, email, password) {
    const response = await backendApi.post("/auth/register", {
      name,
      email,
      password,
    });

    const registeredUser = getUser(response);

    if (registeredUser) {
      setUser(registeredUser);
    } else {
      await refreshUser();
    }

    return response.data;
  }

  async function logout() {
    try {
      await backendApi.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
