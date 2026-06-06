const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

export const getServices = () => request('/services');
export const getStylists = () => request('/stylists');
export const getAvailability = (stylistId, date) =>
  request(`/appointments/availability?stylistId=${stylistId}&date=${date}`);
export const bookAppointment = (payload) =>
  request('/appointments', { method: 'POST', body: JSON.stringify(payload) });
