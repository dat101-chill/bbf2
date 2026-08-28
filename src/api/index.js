import { request, raw } from './client';
import { clearTokens, setTokens } from './tokens';

export const api = {
  auth: {
    async register(email, password, fullName) {
      const data = await request('/auth/register', {
        method: 'POST',
        body: { email, password, fullName },
        skipAuth: true,
      });
      setTokens(data);
      return data;
    },
    async login(email, password) {
      const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
        skipAuth: true,
      });
      setTokens(data);
      return data;
    },
    me: () => request('/auth/me'),
    logout: () => clearTokens(),
    forgotPassword: (email) =>
      request('/auth/forgot-password', { method: 'POST', body: { email }, skipAuth: true }),
    resetPassword: (token, newPassword) =>
      request('/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword },
        skipAuth: true,
      }),
  },

  divisions: {
    list: () => request('/divisions'),
  },

  containerTypes: {
    list: () => request('/container-types'),
  },

  orders: {
    list: () => request('/orders'),
    create: (body) => request('/orders', { method: 'POST', body }),
    update: (id, body) => request(`/orders/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/orders/${id}`, { method: 'DELETE' }),
  },

  parts: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/parts${qs ? `?${qs}` : ''}`);
    },
    create: (body) => request('/parts', { method: 'POST', body }),
    update: (id, body) => request(`/parts/${id}`, { method: 'PATCH', body }),
    assign: (id, containerId) =>
      request(`/parts/${id}/assignment`, { method: 'PATCH', body: { containerId } }),
    remove: (id) => request(`/parts/${id}`, { method: 'DELETE' }),
  },

  containers: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/containers${qs ? `?${qs}` : ''}`);
    },
    create: (body) => request('/containers', { method: 'POST', body }),
    update: (id, body) => request(`/containers/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/containers/${id}`, { method: 'DELETE' }),
  },

  packingRules: {
    list: () => request('/packing-rules'),
    create: (body) => request('/packing-rules', { method: 'POST', body }),
    update: (id, body) => request(`/packing-rules/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/packing-rules/${id}`, { method: 'DELETE' }),
  },

  history: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/history${qs ? `?${qs}` : ''}`);
    },
  },

  loading: {
    solve: (containerId) => request(`/loading/containers/${containerId}/solve`, { method: 'POST' }),
    autoAssign: (containerId) =>
      request(`/loading/containers/${containerId}/auto-assign`, { method: 'POST' }),
    plan: (containerId) => request(`/loading/containers/${containerId}/plan`),
    violations: (containerId) => request(`/loading/containers/${containerId}/violations`),
    recommendContainer: (orderId) => request(`/loading/orders/${orderId}/recommend-container`),
    exportXlsx: (containerId) => raw(`/loading/containers/${containerId}/export.xlsx`),
    exportOrderXlsx: (orderId) => raw(`/loading/orders/${orderId}/export.xlsx`),
  },

  imports: {
    template: () => raw('/imports/template'),
    upload: (file, dryRun, targetOrderId) => {
      const form = new FormData();
      form.append('file', file);
      const qs = new URLSearchParams({ dryRun: String(dryRun) });
      if (targetOrderId) qs.set('targetOrderId', targetOrderId);
      return request(`/imports/xlsx?${qs}`, { method: 'POST', body: form });
    },
  },
};
