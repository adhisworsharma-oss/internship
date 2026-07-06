const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('exam_org_token') : null;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch (e) {
      // response might not be JSON
    }
    throw new Error(errorMessage);
  }

  // Handle deletion or empty responses
  if (response.status === 204) {
    return null;
  }

  try {
    return await response.json();
  } catch (e) {
    return null;
  }
}

export const api = {
  get: (endpoint: string, headers?: HeadersInit) => request(endpoint, { method: 'GET', headers }),
  post: (endpoint: string, body: any, headers?: HeadersInit) => 
    request(endpoint, { method: 'POST', body: JSON.stringify(body), headers }),
  put: (endpoint: string, body: any, headers?: HeadersInit) => 
    request(endpoint, { method: 'PUT', body: JSON.stringify(body), headers }),
  delete: (endpoint: string, headers?: HeadersInit) => request(endpoint, { method: 'DELETE', headers }),
};
