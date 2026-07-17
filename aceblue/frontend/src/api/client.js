const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && data.error) || `Erreur ${res.status}`);
  return data;
}

export const api = {
  // Auth admin
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/auth/me', { token }),

  // Discord joueur
  discordMe: (token) => request('/discord/me', { token }),
  discordLogout: (token) => request('/discord/logout', { method: 'POST', token }),

  // Onglets
  getCategories: () => request('/categories'),
  createCategory: (token, p) => request('/categories', { method: 'POST', body: p, token }),
  updateCategory: (token, id, p) => request(`/categories/${id}`, { method: 'PUT', body: p, token }),
  reorderCategories: (token, ids) => request('/categories/reorder/all', { method: 'PUT', body: { orderedIds: ids }, token }),
  deleteCategory: (token, id) => request(`/categories/${id}`, { method: 'DELETE', token }),

  // Règlements
  getRules: (categoryId) => request(`/rules${categoryId ? `?categoryId=${categoryId}` : ''}`),
  createRule: (token, p) => request('/rules', { method: 'POST', body: p, token }),
  updateRule: (token, id, p) => request(`/rules/${id}`, { method: 'PUT', body: p, token }),
  reorderRules: (token, ids) => request('/rules/reorder/all', { method: 'PUT', body: { orderedIds: ids }, token }),
  deleteRule: (token, id) => request(`/rules/${id}`, { method: 'DELETE', token }),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (token, p) => request('/settings', { method: 'PUT', body: p, token }),

  // WIKI
  getSlides: () => request('/slides'),
  createSlide: (token, p) => request('/slides', { method: 'POST', body: p, token }),
  updateSlide: (token, id, p) => request(`/slides/${id}`, { method: 'PUT', body: p, token }),
  updateSlideElements: (token, id, elements) => request(`/slides/${id}/elements`, { method: 'PUT', body: { elements }, token }),
  reorderSlides: (token, ids) => request('/slides/reorder/all', { method: 'PUT', body: { orderedIds: ids }, token }),
  deleteSlide: (token, id) => request(`/slides/${id}`, { method: 'DELETE', token }),

  // Équipe
  getTeam: () => request('/team'),
  createTeamMember: (token, p) => request('/team', { method: 'POST', body: p, token }),
  updateTeamMember: (token, id, p) => request(`/team/${id}`, { method: 'PUT', body: p, token }),
  reorderTeam: (token, ids) => request('/team/reorder/all', { method: 'PUT', body: { orderedIds: ids }, token }),
  deleteTeamMember: (token, id) => request(`/team/${id}`, { method: 'DELETE', token }),

  // Analytics
  trackEvent: (p) => request('/analytics/track', { method: 'POST', body: p }).catch(() => null),
  getAnalyticsSummary: (token, since) => request(`/analytics/summary${since ? `?since=${encodeURIComponent(since)}` : ''}`, { token }),
  resetAnalytics: (token) => request('/analytics', { method: 'DELETE', token }),

  // Staff
  verifyStaffId: (staffId) => request('/staff/verify', { method: 'POST', body: { staffId } }),
  getStaffRules: (staffId) => request(`/staff/rules?staffId=${encodeURIComponent(staffId)}`),
  getStaffIds: (token) => request('/staff/ids', { token }),
  createStaffId: (token, p) => request('/staff/ids', { method: 'POST', body: p, token }),
  deleteStaffId: (token, id) => request(`/staff/ids/${id}`, { method: 'DELETE', token }),
  getStaffRulesAdmin: (token) => request('/staff/rules/admin', { token }),
  createStaffRule: (token, p) => request('/staff/rules', { method: 'POST', body: p, token }),
  updateStaffRule: (token, id, p) => request(`/staff/rules/${id}`, { method: 'PUT', body: p, token }),
  reorderStaffRules: (token, ids) => request('/staff/rules/reorder/all', { method: 'PUT', body: { orderedIds: ids }, token }),
  deleteStaffRule: (token, id) => request(`/staff/rules/${id}`, { method: 'DELETE', token }),

  // Propositions (public)
  getProposals: () => request('/proposals'),
  getNextArticleNumber: (categoryId) => request(`/proposals/next-number/${categoryId}`),
  createProposal: (discordToken, p) => request('/proposals', { method: 'POST', body: p, token: discordToken }),

  // Propositions (admin)
  getProposalsAdmin: (token, status) => request(`/proposals/admin${status ? `?status=${status}` : ''}`, { token }),
  updateProposal: (token, id, p) => request(`/proposals/${id}`, { method: 'PUT', body: p, token }),
  publishProposal: (token, id) => request(`/proposals/${id}/publish`, { method: 'POST', token }),
  deleteProposal: (token, id) => request(`/proposals/${id}`, { method: 'DELETE', token }),
};
