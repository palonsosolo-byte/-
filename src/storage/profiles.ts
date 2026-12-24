export interface LocalProfile {
  id: string;
  name: string;
  nameKey: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

const PROFILES_KEY = 'knitpet_profiles_v1';
const ACTIVE_PROFILE_KEY = 'knitpet_active_profile_v1';

function getProfiles(): LocalProfile[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROFILES_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles: LocalProfile[]): void {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function randomHex(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const parts = hex.match(/.{1,2}/g) ?? [];
  const bytes = new Uint8Array(parts.length);
  parts.forEach((part, index) => {
    bytes[index] = parseInt(part, 16);
  });
  return bytes;
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Безопасное хеширование недоступно в этом браузере');
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: 120_000,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function getActiveProfile(): LocalProfile | null {
  const id = localStorage.getItem(ACTIVE_PROFILE_KEY);
  return id ? getProfiles().find((profile) => profile.id === id) ?? null : null;
}

export function getProfileNames(): string[] {
  return getProfiles().map((profile) => profile.name);
}

export async function registerLocalProfile(name: string, password: string): Promise<LocalProfile> {
  const trimmedName = name.trim();
  if (trimmedName.length < 2) throw new Error('Введите имя длиной не менее 2 символов');
  if (password.length < 6) throw new Error('Пароль должен содержать не менее 6 символов');

  const nameKey = normalizeName(trimmedName);
  if (getProfiles().some((profile) => profile.nameKey === nameKey)) {
    throw new Error('Профиль с таким именем уже существует');
  }

  const salt = randomHex(16);
  const profile: LocalProfile = {
    id: crypto.randomUUID(),
    name: trimmedName,
    nameKey,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: Date.now(),
  };
  saveProfiles([...getProfiles(), profile]);
  localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  return profile;
}

export async function loginLocalProfile(name: string, password: string): Promise<LocalProfile> {
  const nameKey = normalizeName(name);
  const profile = getProfiles().find((item) => item.nameKey === nameKey);
  if (!profile) throw new Error('Профиль с таким именем не найден');
  const passwordHash = await hashPassword(password, profile.salt);
  if (passwordHash !== profile.passwordHash) throw new Error('Неверный пароль');
  localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  return profile;
}

export function logoutLocalProfile(): void {
  localStorage.removeItem(ACTIVE_PROFILE_KEY);
}
