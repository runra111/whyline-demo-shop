export async function post(url, body, options = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
