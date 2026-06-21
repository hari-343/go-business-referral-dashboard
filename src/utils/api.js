import Cookies from 'js-cookie';

const AUTH_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin';
const REFERRALS_URL =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals';

const TOKEN_COOKIE = 'jwt_token';

export function getToken() {
  return Cookies.get(TOKEN_COOKIE);
}

export function setToken(token) {
  Cookies.set(TOKEN_COOKIE, token);
}

export function clearToken() {
  Cookies.remove(TOKEN_COOKIE);
}

/**
 * POST email/password to the sign-in endpoint.
 * Always performs the request — caller decides whether fields are valid.
 * Returns { token } on success, throws an Error with .message on failure.
 */
export async function signIn(email, password) {
  const response = await fetch(AUTH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = json?.message || 'Invalid email or password';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const token = json?.data?.token;
  if (!token) {
    throw new Error('Invalid email or password');
  }

  return { token };
}

/**
 * GET referrals with optional search/sort/id query params.
 * Always sends the Bearer token from the jwt_token cookie.
 */
export async function fetchReferrals({ search, sort, id } = {}) {
  const token = getToken();
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (sort) params.set('sort', sort);
  if (id !== undefined && id !== null) params.set('id', id);

  const query = params.toString();
  const url = query ? `${REFERRALS_URL}?${query}` : REFERRALS_URL;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = json?.message || 'Something went wrong';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  // The payload may nest everything under `data`, or — per spec — have
  // metrics / serviceSummary / referral sitting beside `referrals` on the
  // same object. Normalize to a single shape either way.
  return json?.data ?? json;
}
