const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function apiErrorMessage(error) {
  if (error?.errors?.length) return error.errors.map((item) => item.msg || item.message).join(', ');
  return error?.message || 'Something went wrong. Please try again.';
}

export async function request(path, { token, method = 'GET', body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : {};

  if (!response.ok) {
    throw data;
  }

  return data;
}
