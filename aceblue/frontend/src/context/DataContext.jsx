import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [rules, setRules] = useState([]);
  const [settings, setSettings] = useState(null);
  const [slides, setSlides] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [staffIds, setStaffIds] = useState([]);
  const [staffRules, setStaffRules] = useState([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, allRules, siteSettings, allSlides, allTeam] = await Promise.all([
        api.getCategories(),
        api.getRules(),
        api.getSettings(),
        api.getSlides(),
        api.getTeam(),
      ]);
      setCategories(cats.sort((a, b) => a.order - b.order));
      setRules(allRules);
      setSettings(siteSettings);
      setSlides(allSlides.sort((a, b) => a.order - b.order));
      setTeamMembers(allTeam.sort((a, b) => a.order - b.order));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const rulesForCategory = useCallback(
    (categoryId) => rules.filter((r) => r.categoryId === categoryId).sort((a, b) => a.order - b.order),
    [rules]
  );

  // --- Actions onglets ---
  const createCategory = async (payload) => {
    const created = await api.createCategory(token, payload);
    setCategories((prev) => [...prev, created].sort((a, b) => a.order - b.order));
    return created;
  };

  const updateCategory = async (id, payload) => {
    const updated = await api.updateCategory(token, id, payload);
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)).sort((a, b) => a.order - b.order));
    return updated;
  };

  const deleteCategory = async (id) => {
    await api.deleteCategory(token, id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setRules((prev) => prev.filter((r) => r.categoryId !== id));
  };

  const reorderCategories = async (orderedIds) => {
    const updated = await api.reorderCategories(token, orderedIds);
    setCategories(updated.sort((a, b) => a.order - b.order));
  };

  // --- Actions règlements ---
  const createRule = async (payload) => {
    const created = await api.createRule(token, payload);
    setRules((prev) => [...prev, created]);
    return created;
  };

  const updateRule = async (id, payload) => {
    const updated = await api.updateRule(token, id, payload);
    setRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  };

  const deleteRule = async (id) => {
    await api.deleteRule(token, id);
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const reorderRules = async (orderedIds) => {
    await api.reorderRules(token, orderedIds);
    setRules((prev) => {
      const next = [...prev];
      orderedIds.forEach((id, index) => {
        const rule = next.find((r) => r.id === id);
        if (rule) rule.order = index;
      });
      return next;
    });
  };

  // --- Réglages du site ---
  const updateSettings = async (payload) => {
    const updated = await api.updateSettings(token, payload);
    setSettings(updated);
    return updated;
  };

  // --- Actions WIKI (slides) ---
  const createSlide = async (payload) => {
    const created = await api.createSlide(token, payload);
    setSlides((prev) => [...prev, created].sort((a, b) => a.order - b.order));
    return created;
  };

  const updateSlide = async (id, payload) => {
    const updated = await api.updateSlide(token, id, payload);
    setSlides((prev) => prev.map((s) => (s.id === id ? updated : s)));
    return updated;
  };

  const updateSlideElements = async (id, elements) => {
    const updated = await api.updateSlideElements(token, id, elements);
    setSlides((prev) => prev.map((s) => (s.id === id ? updated : s)));
    return updated;
  };

  const deleteSlide = async (id) => {
    await api.deleteSlide(token, id);
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const reorderSlides = async (orderedIds) => {
    const updated = await api.reorderSlides(token, orderedIds);
    setSlides(updated.sort((a, b) => a.order - b.order));
  };

  // --- Actions SUR NOUS (équipe) ---
  const createTeamMember = async (payload) => {
    const created = await api.createTeamMember(token, payload);
    setTeamMembers((prev) => [...prev, created].sort((a, b) => a.order - b.order));
    return created;
  };

  const updateTeamMember = async (id, payload) => {
    const updated = await api.updateTeamMember(token, id, payload);
    setTeamMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
    return updated;
  };

  const deleteTeamMember = async (id) => {
    await api.deleteTeamMember(token, id);
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const reorderTeam = async (orderedIds) => {
    const updated = await api.reorderTeam(token, orderedIds);
    setTeamMembers(updated.sort((a, b) => a.order - b.order));
  };

  // --- RÈGLEMENT STAFF (admin uniquement, chargé à la demande) ---
  const loadStaffData = useCallback(async () => {
    if (!token) return;
    const [ids, rules] = await Promise.all([api.getStaffIds(token), api.getStaffRulesAdmin(token)]);
    setStaffIds(ids);
    setStaffRules(rules.sort((a, b) => a.order - b.order));
    setStaffLoaded(true);
  }, [token]);

  const createStaffId = async (payload) => {
    const created = await api.createStaffId(token, payload);
    setStaffIds((prev) => [...prev, created]);
    return created;
  };

  const deleteStaffId = async (id) => {
    await api.deleteStaffId(token, id);
    setStaffIds((prev) => prev.filter((entry) => entry.id !== id));
  };

  const createStaffRule = async (payload) => {
    const created = await api.createStaffRule(token, payload);
    setStaffRules((prev) => [...prev, created]);
    return created;
  };

  const updateStaffRule = async (id, payload) => {
    const updated = await api.updateStaffRule(token, id, payload);
    setStaffRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  };

  const deleteStaffRule = async (id) => {
    await api.deleteStaffRule(token, id);
    setStaffRules((prev) => prev.filter((r) => r.id !== id));
  };

  const reorderStaffRules = async (orderedIds) => {
    await api.reorderStaffRules(token, orderedIds);
    setStaffRules((prev) => {
      const next = [...prev];
      orderedIds.forEach((id, index) => {
        const rule = next.find((r) => r.id === id);
        if (rule) rule.order = index;
      });
      return next.sort((a, b) => a.order - b.order);
    });
  };

  return (
    <DataContext.Provider
      value={{
        categories,
        rules,
        settings,
        slides,
        teamMembers,
        loading,
        error,
        refresh,
        rulesForCategory,
        createCategory,
        updateCategory,
        deleteCategory,
        reorderCategories,
        createRule,
        updateRule,
        deleteRule,
        reorderRules,
        updateSettings,
        createSlide,
        updateSlide,
        updateSlideElements,
        deleteSlide,
        reorderSlides,
        createTeamMember,
        updateTeamMember,
        deleteTeamMember,
        reorderTeam,
        staffIds,
        staffRules,
        staffLoaded,
        loadStaffData,
        createStaffId,
        deleteStaffId,
        createStaffRule,
        updateStaffRule,
        deleteStaffRule,
        reorderStaffRules,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData doit être utilisé dans un DataProvider');
  return ctx;
}
