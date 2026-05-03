import { API_BASE_URL } from '../config';

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: body == null ? undefined : JSON.stringify(body),
});

const handle = async (res) => {
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }
  if (!res.ok) {
    const err = new Error((data && data.message) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
};

export const api = {
  // ───── Auth ─────
  login: (email, password) =>
    fetch(`${API_BASE_URL}/auth/login`, json('POST', { email, password })).then(handle),

  register: (payload) =>
    fetch(`${API_BASE_URL}/auth/register`, json('POST', payload)).then(handle),

  registerManager: (payload) =>
    fetch(`${API_BASE_URL}/auth/register-manager`, json('POST', payload)).then(handle),

  registerWorker: (payload) =>
    fetch(`${API_BASE_URL}/auth/register-worker`, json('POST', payload)).then(handle),

  updateSettings: (payload) =>
    fetch(`${API_BASE_URL}/auth/settings`, json('PUT', payload)).then(handle),

  listManagers: () =>
    fetch(`${API_BASE_URL}/auth/managers`).then(handle),

  updateManager: (id, payload) =>
    fetch(`${API_BASE_URL}/auth/managers/${id}`, json('PUT', payload)).then(handle),

  deleteManager: (id) =>
    fetch(`${API_BASE_URL}/auth/managers/${id}`, json('DELETE')).then(handle),

  listWorkers: () =>
    fetch(`${API_BASE_URL}/auth/workers`).then(handle),

  updateWorker: (id, payload) =>
    fetch(`${API_BASE_URL}/auth/workers/${id}`, json('PUT', payload)).then(handle),

  deleteWorker: (id) =>
    fetch(`${API_BASE_URL}/auth/workers/${id}`, json('DELETE')).then(handle),

  listUsers: (requestedBy, role = 'Resident') =>
    fetch(
      `${API_BASE_URL}/auth/users?role=${encodeURIComponent(role)}&requestedBy=${encodeURIComponent(requestedBy)}`
    ).then(handle),

  createUser: (payload) =>
    fetch(`${API_BASE_URL}/auth/users`, json('POST', payload)).then(handle),

  updateUser: (id, payload) =>
    fetch(`${API_BASE_URL}/auth/users/${id}`, json('PUT', payload)).then(handle),

  deleteUser: (id, requestedBy) =>
    fetch(
      `${API_BASE_URL}/auth/users/${id}?requestedBy=${encodeURIComponent(requestedBy)}`,
      json('DELETE')
    ).then(handle),

  // ───── Reports ─────
  listReports: (userId) => {
    const q = userId ? `?userId=${userId}` : '';
    return fetch(`${API_BASE_URL}/reports${q}`).then(handle);
  },

  createReport: (payload) =>
    fetch(`${API_BASE_URL}/reports`, json('POST', payload)).then(handle),

  updateReport: (id, payload) =>
    fetch(`${API_BASE_URL}/reports/${id}`, json('PUT', payload)).then(handle),

  deleteReport: (id) =>
    fetch(`${API_BASE_URL}/reports/${id}`, json('DELETE')).then(handle),

  // ───── Tasks ─────
  listTasks: () => fetch(`${API_BASE_URL}/tasks`).then(handle),

  createTask: (payload) =>
    fetch(`${API_BASE_URL}/tasks`, json('POST', payload)).then(handle),

  updateTask: (id, payload) =>
    fetch(`${API_BASE_URL}/tasks/${id}`, json('PUT', payload)).then(handle),

  deleteTask: (id) =>
    fetch(`${API_BASE_URL}/tasks/${id}`, json('DELETE')).then(handle),

  // ───── Vehicles ─────
  listVehicles: () => fetch(`${API_BASE_URL}/vehicles`).then(handle),

  createVehicle: (payload) =>
    fetch(`${API_BASE_URL}/vehicles`, json('POST', payload)).then(handle),

  updateVehicle: (id, payload) =>
    fetch(`${API_BASE_URL}/vehicles/${id}`, json('PUT', payload)).then(handle),

  deleteVehicle: (id) =>
    fetch(`${API_BASE_URL}/vehicles/${id}`, json('DELETE')).then(handle),

  // ───── Billing ─────
  listInvoices: () => fetch(`${API_BASE_URL}/billing`).then(handle),

  listResidentInvoices: (userId) =>
    fetch(`${API_BASE_URL}/billing/resident/${userId}`).then(handle),

  listAvailableTasks: () =>
    fetch(`${API_BASE_URL}/billing/available-tasks`).then(handle),

  migrateBillingTasks: () =>
    fetch(`${API_BASE_URL}/billing/migrate-tasks`).then(handle).catch(() => null),

  createInvoice: (payload) =>
    fetch(`${API_BASE_URL}/billing`, json('POST', payload)).then(handle),

  payInvoice: (invoiceId) =>
    fetch(`${API_BASE_URL}/billing/${invoiceId}/pay`, json('PUT')).then(handle),

  deleteInvoice: (invoiceId) =>
    fetch(`${API_BASE_URL}/billing/${invoiceId}`, json('DELETE')).then(handle),
};

export default api;
