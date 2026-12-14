export const apiOrigin = (
  process.env.NEXT_PUBLIC_API_ORIGIN ??
  (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8000' : '')
).replace(/\/+$/, '');
