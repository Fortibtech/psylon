// src/contexts/AuthContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/api'; // Ton instance axios préconfigurée

type User = {
  id: number;
  email: string;
  nom?: string;
  prenom?: string;
  roles: string[];
  timezone?: string;
  photoUrl?: string;
  speciality?: string;
  bio?: string;
  // ...ajoute ce dont tu as besoin
};

type AuthContextType = {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Charger token au lancement
  useEffect(() => {
    const loadToken = async () => {
      const storedToken = await AsyncStorage.getItem('jwt');
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
        await fetchProfile(storedToken);
      }
      setLoading(false);
    };
    loadToken();
  }, []);

  // Fonction pour aller chercher le profil utilisateur
  const fetchProfile = async (currentToken?: string) => {
    try {
      const res = await api.get('/api/profile', {
        headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : undefined,
      });
      setUser(res.data);
    } catch (err) {
      setUser(null);
    }
  };

  // Connexion
  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/login_check', { email, password });
      setToken(data.token);
      await AsyncStorage.setItem('jwt', data.token);
      api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
      await fetchProfile(data.token);
    } finally {
      setLoading(false);
    }
  };

  // Inscription
  const register = async (payload: any) => {
    setLoading(true);
    let response;
    // Gestion fichier (image de profil)
    const hasFile = payload.photo && (typeof payload.photo !== "string");
    if (hasFile) {
      const form = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (key === 'photo' && value) {form.append('photo', value);}
        else if (value !== undefined) {form.append(key, value);}
      });
      response = await api.post('/api/register', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } else {
      response = await api.post('/api/register', payload);
    }
    setToken(response.data.token);
    await AsyncStorage.setItem('jwt', response.data.token);
    api.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
    await fetchProfile(response.data.token);
    setLoading(false);
  };

  // Déconnexion
  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem('jwt');
    delete api.defaults.headers.common.Authorization;
  };

  // Refresh manuel (si update du profil, etc.)
  const refreshUser = async () => {
    if (token) {await fetchProfile(token);}
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
