import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const STORAGE_KEY = 'aceblue_staff_id';

// Gère l'accès au règlement staff : mémorise l'ID localement pour le confort,
// mais le revérifie systématiquement auprès du serveur à chaque chargement de page
// et avant chaque consultation, afin qu'une révocation côté admin coupe l'accès immédiatement.
export function useStaffAccess() {
  const [staffId, setStaffId] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [status, setStatus] = useState('checking'); // 'checking' | 'granted' | 'denied'
  const [error, setError] = useState(null);

  const checkAccess = useCallback(async (idToCheck) => {
    if (!idToCheck) {
      setStatus('denied');
      return false;
    }
    try {
      const res = await api.verifyStaffId(idToCheck);
      if (res.valid) {
        setStatus('granted');
        return true;
      }
      setStatus('denied');
      return false;
    } catch (err) {
      setStatus('denied');
      setError(err.message);
      return false;
    }
  }, []);

  // Revérifie systématiquement au chargement (et si l'ID change), pour que toute
  // révocation côté admin se reflète dès la prochaine visite — pas de confiance aveugle au cache.
  useEffect(() => {
    setStatus('checking');
    if (!staffId) {
      setStatus('denied');
      return;
    }
    checkAccess(staffId);
  }, [staffId, checkAccess]);

  const submitId = async (value) => {
    setError(null);
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Veuillez saisir un identifiant.');
      return false;
    }
    setStatus('checking');
    const ok = await checkAccess(trimmed);
    if (ok) {
      localStorage.setItem(STORAGE_KEY, trimmed);
      setStaffId(trimmed);
    } else {
      setError('Identifiant invalide ou révoqué.');
    }
    return ok;
  };

  const clearAccess = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStaffId('');
    setStatus('denied');
  };

  return { staffId, status, error, submitId, clearAccess };
}
