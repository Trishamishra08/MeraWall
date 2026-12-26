import { env } from '../config/env.js';

const BASE = env.apiUrl;

/** Which part of the API this client uses. '~/walls' in a path means '/<area>/walls'. */
let area = 'owner';
export const configureClient = (options) => { area = options.area; };
export const areaKey = (name) => `merawall.${area}.${name}`;
const full = (path) => (path.startsWith('~') ? `/${area}${path.slice(1)}` : path);

export const getToken = () => localStorage.getItem(areaKey('token'));
export const setToken = (token) => (token ? localStorage.setItem(areaKey('token'), token) : localStorage.removeItem(areaKey('token')));
export const mediaUrl = (path) => (path?.startsWith('/') ? BASE + path : path);

export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Checked on import.meta.env directly so an api build leaves the demo code out completely. */
const demoServer = import.meta.env.VITE_DATA_MODE === 'demo' ? import('../demo/server.js') : null;

async function askDemo(request) {
  const { handle } = await demoServer;
  const { status, body } = await handle({ ...request, token: getToken() });
  if (status >= 400) throw toError(status, body);
  return body;
}

let onSignedOut = () => {};
export const setSignedOutHandler = (fn) => { onSignedOut = fn; };

const OFFLINE = 'Could not reach Mera Wall. Check your internet and try again.';

function toError(status, body) {
  if (status === 401) onSignedOut();
  // No JSON error body means a proxy or gateway answered instead of the API.
  return new ApiError(body?.error?.message || OFFLINE, { status, fields: body?.error?.fields });
}

const parseJson = (text) => {
  try { return JSON.parse(text); } catch { return null; }
};

const authHeader = () => (getToken() ? { Authorization: `Bearer ${getToken()}` } : {});

export async function api(path, { method = 'GET', body } = {}) {
  if (env.isDemo) return askDemo({ path: full(path), method, body });
  let res;
  let text;
  try {
    res = await fetch(`${BASE}/api/v1${full(path)}`, {
      method,
      headers: { ...authHeader(), ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    text = await res.text();
  } catch {
    throw new ApiError(OFFLINE);
  }
  if (!res.ok) throw toError(res.status, parseJson(text));
  return parseJson(text);
}

/** XHR because fetch cannot report upload progress. */
export function upload(path, formData, onProgress) {
  if (env.isDemo) return askDemo({ path: full(path), method: 'POST', body: formData });
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}/api/v1${full(path)}`);
    for (const [k, v] of Object.entries(authHeader())) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new ApiError(OFFLINE));
    xhr.onload = () => {
      const body = parseJson(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(toError(xhr.status, body));
    };
    xhr.send(formData);
  });
}
