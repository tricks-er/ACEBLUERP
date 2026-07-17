import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const STORAGE_KEY = 'aceblue_discord_token';

export function useDiscordSession() {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser]   = useState(null);
  const [loading, setLoading] = useState(true);

  const verify = useCallback(async (t) => {
    if (!t) { setUser(null); setLoading(false); return; }
    try {
      const u = await api.discordMe(t);
      setUser(u);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Récupère le token depuis l'URL après le callback OAuth Discord
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const discordToken = params.get('discord_token');
    const error = params.get('error');
    if (discordToken) {
      localStorage.setItem(STORAGE_KEY, discordToken);
      setToken(discordToken);
      // Nettoie l'URL
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (error) {
      console.warn('[Discord OAuth]', error);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    verify(token);
  }, [token, verify]);

  const logout = async () => {
    if (token) await api.discordLogout(token).catch(() => null);
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  return { token, user, loading, isConnected: !!user, logout };
}
