import { useEffect, useRef } from 'react';
import { api } from '../api/client';

// Enregistre un clic immédiat quand tabKey change, et la durée passée
// sur l'onglet précédent au moment où l'utilisateur en change ou quitte la page.
export function useTabTracking(tabKey, tabLabel) {
  const enteredAtRef = useRef(Date.now());
  const lastTabRef = useRef({ key: tabKey, label: tabLabel });

  useEffect(() => {
    if (!tabKey) return;

    // Enregistre la durée passée sur l'onglet précédent (s'il y en avait un)
    const previous = lastTabRef.current;
    const now = Date.now();
    if (previous.key && previous.key !== tabKey) {
      const durationMs = now - enteredAtRef.current;
      api.trackEvent({ type: 'tab_duration', tabKey: previous.key, tabLabel: previous.label, durationMs });
    }

    // Enregistre le clic sur le nouvel onglet
    api.trackEvent({ type: 'tab_click', tabKey, tabLabel });

    enteredAtRef.current = now;
    lastTabRef.current = { key: tabKey, label: tabLabel };
  }, [tabKey, tabLabel]);

  // Enregistre la durée de la dernière session quand l'utilisateur quitte/ferme la page
  useEffect(() => {
    const handleUnload = () => {
      const { key, label } = lastTabRef.current;
      if (!key) return;
      const durationMs = Date.now() - enteredAtRef.current;
      // navigator.sendBeacon serait idéal mais on reste simple avec fetch keepalive via l'API existante
      api.trackEvent({ type: 'tab_duration', tabKey: key, tabLabel: label, durationMs });
    };

    window.addEventListener('beforeunload', handleUnload);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') handleUnload();
    });

    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);
}
