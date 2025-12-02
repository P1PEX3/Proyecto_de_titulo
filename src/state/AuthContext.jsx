import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "outfly_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        setUser(null);
      }
    }
  }, []);

  const login = (email, password) => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      throw new Error("No existe usuario registrado. Regístrate primero.");
    }
    const parsed = JSON.parse(stored);
    if (parsed.email === email && parsed.password === password) {
      setUser(parsed);
      return;
    }
    throw new Error("Correo o contraseña incorrectos.");
  };

  const register = (email, password) => {
    const payload = { email, password };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setUser(payload);
  };

  const logout = () => {
  // Borra el usuario guardado en localStorage
  window.localStorage.removeItem(STORAGE_KEY);
  // Limpia el estado en memoria
  setUser(null);
};


  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}