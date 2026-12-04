import { useState } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authStore';

const STORAGE_KEY = 'aura-spa-user';

function readStoredUser() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = async (email, password) => {
    const response = await authService.login({ email, password });

    const session = {
      id: response.id,
      nombreCompleto: response.nombreCompleto,
      email: response.email,
      rol: response.rol,
      especialistaId: response.especialistaId ?? null,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}
