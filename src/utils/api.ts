// All crypto operations use the browser's native Web Crypto API.
// No backend required — share links are fully self-contained in the URL.

const IV = new Uint8Array(12); // fixed zero IV (key is always single-use)

export async function generateKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function exportKey(key: CryptoKey): Promise<string> {
  const jwk = await crypto.subtle.exportKey('jwk', key);
  return jwk.k as string;
}

export async function importKey(k: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'jwk',
    { kty: 'oct', k, alg: 'A256GCM', ext: true },
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

export async function encrypt(key: CryptoKey, data: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(data);
  const buf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: IV }, key, encoded);
  return new Uint8Array(buf);
}

export async function decrypt(key: CryptoKey, data: Uint8Array): Promise<string> {
  const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: IV }, key, data.buffer as ArrayBuffer);
  return new TextDecoder().decode(buf);
}

function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function fromBase64Url(str: string): Uint8Array {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function createShareUrl(config: object): Promise<string> {
  const key = await generateKey();
  const keyStr = await exportKey(key);
  const encrypted = await encrypt(key, JSON.stringify(config));
  const dataParam = toBase64Url(encrypted);
  const base = window.location.origin + window.location.pathname;
  return `${base}?data=${dataParam}&key=${keyStr}`;
}

export async function loadFromShareUrl(): Promise<object | null> {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('data') || !params.has('key')) return null;
  try {
    const key = await importKey(params.get('key')!);
    const bytes = fromBase64Url(params.get('data')!);
    const json = await decrypt(key, bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}
