const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_KEY = 'authToken';

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem('currentUser');
  sessionStorage.removeItem('doctorProfile');
}

async function request(endpoint, options = {}) {
  const defaultHeaders = {
    'Content-Type': 'application/json'
  };

  const token = getStoredToken();
  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.details = data;
    throw error;
  }

  return data;
}

export const authApi = {
  signup(userData) {
    return request('/auth/signup', {
      method: 'POST',
      body: userData
    });
  },
  login(email, password, role) {
    return request('/auth/login', {
      method: 'POST',
      body: { email, password, role }
    });
  },
  getMe() {
    return request('/auth/me');
  },
  logout() {
    return request('/auth/logout', { method: 'POST' });
  }
};

export const doctorsApi = {
  getAll(specialty = '') {
    const query = specialty && specialty !== 'All' ? `?specialty=${encodeURIComponent(specialty)}` : '';
    return request(`/doctors${query}`);
  },
  getById(id) {
    return request(`/doctors/${id}`);
  },
  getAvailability(id, { date, startDate, endDate } = {}) {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const qs = params.toString();
    return request(`/doctors/${id}/availability${qs ? `?${qs}` : ''}`);
  },
  getNextAvailable(id, startDate, duration = 30) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (duration) params.append('duration', String(duration));
    return request(`/doctors/${id}/next-available?${params.toString()}`);
  }
};

export const appointmentsApi = {
  create(appointmentData) {
    return request('/appointments', {
      method: 'POST',
      body: appointmentData
    });
  },
  getMy(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
    );
    const qs = new URLSearchParams(cleanParams).toString();
    return request(`/appointments/my${qs ? `?${qs}` : ''}`);
  },
  getById(id) {
    return request(`/appointments/${id}`);
  },
  updateStatus(id, status, rejectionReason = '') {
    return request(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: { status, rejectionReason }
    });
  },
  cancel(id) {
    return request(`/appointments/${id}/cancel`, {
      method: 'PATCH'
    });
  },
  reschedule(id, rescheduleData) {
    return request(`/appointments/${id}/reschedule`, {
      method: 'PATCH',
      body: rescheduleData
    });
  }
};

export const reviewsApi = {
  getAll(doctorId = '') {
    const query = doctorId && doctorId !== 'All' ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
    return request(`/reviews${query}`);
  },
  create(reviewData) {
    return request('/reviews', {
      method: 'POST',
      body: reviewData
    });
  }
};

export const adminApi = {
  getStats() {
    return request('/admin/stats');
  },
  getRooms() {
    return request('/admin/rooms');
  }
};

export const healthApi = {
  check() {
    return request('/health');
  }
};
