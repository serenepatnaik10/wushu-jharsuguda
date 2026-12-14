import { apiRequest } from '../shared/api.js';

function withQuery(path, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') qs.set(key, value);
  });
  const query = qs.toString();
  return query ? `${path}?${query}` : path;
}

export function getCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function login(credentials) {
  return apiRequest('/api/auth/login', { method: 'POST', body: credentials });
}

export function logout() {
  return apiRequest('/api/auth/logout', { method: 'POST' });
}

export function changePassword(data) {
  return apiRequest('/api/auth/change-password', { method: 'POST', body: data });
}

export function getCollection(resource, params = { limit: 200 }) {
  return apiRequest(withQuery(`/api/admin/collections/${resource}`, params));
}

export function createCollectionItem(resource, data) {
  return apiRequest(`/api/admin/collections/${resource}`, { method: 'POST', body: data });
}

export function updateCollectionItem(resource, id, data) {
  return apiRequest(`/api/admin/collections/${resource}/${id}`, { method: 'PUT', body: data });
}

export function deleteCollectionItem(resource, id) {
  return apiRequest(`/api/admin/collections/${resource}/${id}`, { method: 'DELETE' });
}

export function setCollectionItemVisibility(resource, id, visible) {
  return apiRequest(`/api/admin/collections/${resource}/${id}/visibility`, {
    method: 'PATCH',
    body: { visible },
  });
}

export function getSingleton(resource) {
  return apiRequest(`/api/admin/singletons/${resource}`);
}

export function updateSingleton(resource, data) {
  return apiRequest(`/api/admin/singletons/${resource}`, { method: 'PUT', body: data });
}

export function uploadFile(file, folder = 'cms') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  return apiRequest('/api/admin/upload', { method: 'POST', body: formData, isFormData: true });
}

export function getRoles() {
  return apiRequest('/api/platform/roles');
}

export function createRole(data) {
  return apiRequest('/api/platform/roles', { method: 'POST', body: data });
}

export function updateRole(id, data) {
  return apiRequest(`/api/platform/roles/${id}`, { method: 'PUT', body: data });
}

export function deleteRole(id) {
  return apiRequest(`/api/platform/roles/${id}`, { method: 'DELETE' });
}

export function getPermissions() {
  return apiRequest('/api/platform/permissions');
}

export function getUsers() {
  return apiRequest('/api/platform/users');
}

export function createUser(data) {
  return apiRequest('/api/platform/users', { method: 'POST', body: data });
}

export function updateUser(id, data) {
  return apiRequest(`/api/platform/users/${id}`, { method: 'PUT', body: data });
}

export function deleteUser(id) {
  return apiRequest(`/api/platform/users/${id}`, { method: 'DELETE' });
}

export function getPlatformSettings() {
  return apiRequest('/api/platform/settings');
}

export function updatePlatformSettings(data) {
  return apiRequest('/api/platform/settings', { method: 'PUT', body: data });
}

export function getAuditLogs(params = {}) {
  return apiRequest(withQuery('/api/platform/audit-logs', params));
}
