import { createContext, useContext, useState } from 'react';
import { auth, setToken } from '../services/api.js';

const AuthContext = createContext(null);
const USER_KEY = 'tbmate_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const save = (u) => {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  };

  const login = async (payload) => {
    const { token, user: u } = await auth.login(payload);
    // Akun nakes dipakai di dashboard web (folder /web), bukan di aplikasi HP.
    if (u.role === 'nakes') throw new Error('Akun tenaga kesehatan masuk lewat Dashboard Faskes (web), bukan aplikasi ini.');
    setToken(token);
    save(u);
    return u;
  };

  const register = async (payload) => {
    const { token, user: u } = await auth.register(payload);
    setToken(token);
    save(u);
    return u;
  };

  const loginGoogle = async () => {
    const { token, user: u } = await auth.loginGoogle();
    setToken(token);
    save(u);
    return u;
  };

  const chooseRole = async (role) => {
    await auth.setRole(role, user?.email);
    save({ ...user, role });
  };

  /** Perbarui data user yang tersimpan (mis. setelah edit Profil Saya). */
  const updateUser = (data) => save({ ...user, ...data });

  const logout = () => {
    setToken(null);
    save(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, loginGoogle, chooseRole, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
