const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const getAuthToken = () => localStorage.getItem('access_token');
export const setAuthToken = (token) => localStorage.setItem('access_token', token);
export const removeAuthToken = () => localStorage.removeItem('access_token');

export const apiCall = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Handle FormData (used for OAuth2PasswordRequestForm in FastAPI)
  if (options.body instanceof URLSearchParams) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Attempt to parse error detail from FastAPI
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (e) {
      errorMessage = response.statusText;
    }
    
    // Auto logout on 401
    if (response.status === 401) {
      removeAuthToken();
      window.location.href = '/signin';
    }

    throw new Error(errorMessage);
  }

  return response.json();
};

export const api = {
  auth: {
    login: (username, password) => {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      return apiCall('/auth/login', {
        method: 'POST',
        body: params,
      });
    },
    register: (username, password) => {
      return apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    },
  },
  data: {
    getSummary: () => apiCall('/summary'),
    getNodes: () => apiCall('/nodes'),
    getLogs: (skip = 0, limit = 50) => apiCall(`/log?skip=${skip}&limit=${limit}`),
  }
};
