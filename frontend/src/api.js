const BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, method = 'GET', body) {
  const res = await fetch(BASE + path, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
