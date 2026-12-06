import { readStoredString, removeStoredKey, setStoredString } from '../stores/storagePrimitives';

// src/search/neteaseSession.ts
// The web build's NetEase sign-in. ncmapi (ncmapi.bixygames.com) answers the QR login with a cookie;
// every NetEase request of the public adapter then carries it, so the account's rights decide what
// /song/url returns (VIP songs become playable). Without a cookie the adapter keeps working anonymously.
const NCM = 'https://ncmapi.bixygames.com';
const SESSION_KEY = 'folia_web_netease_cookie';

export type NeteaseAccount = {
    nickname: string;
    avatarUrl: string | null;
};

export type NeteaseQrCode = {
    key: string;
    /** The QR image as a data URL (`qrimg=true`). */
    image: string;
};

export type NeteaseQrState = {
    /** ncmapi's login codes: 800 expired, 801 waiting, 802 scanned, 803 confirmed. */
    code: number;
    message: string;
    /** The session cookie, only on 803. */
    cookie: string | null;
};

const readStoredSession = (): string => readStoredString(SESSION_KEY) ?? '';

let session = readStoredSession();
const listeners = new Set<() => void>();

export const subscribeNeteaseSession = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

const notify = () => {
    listeners.forEach(listener => listener());
};

export const getNeteaseSession = (): string => session;

export const hasNeteaseSession = (): boolean => Boolean(session);

export const saveNeteaseSession = (cookie: string): void => {
    session = cookie;
    try {
        setStoredString(SESSION_KEY, cookie);
    } catch (error) {
        console.warn('[NeteaseSession] could not store the session', error);
    }
    notify();
};

export const clearNeteaseSession = (): void => {
    session = '';
    try {
        removeStoredKey(SESSION_KEY);
    } catch (error) {
        console.warn('[NeteaseSession] could not clear the session', error);
    }
    notify();
};

/** The URL with `cookie=` added: ncmapi takes the session as a query parameter (a header is not settable here). */
export const withNeteaseSession = (url: string): string => (
    session ? `${url}${url.includes('?') ? '&' : '?'}cookie=${encodeURIComponent(session)}` : url
);

const fetchJson = async (url: string): Promise<Record<string, unknown>> => {
    const response = await fetch(url);
    const text = await response.text();
    try {
        return JSON.parse(text) as Record<string, unknown>;
    } catch {
        throw new Error(`ncmapi returned a non-JSON response (${response.status})`);
    }
};

export const requestNeteaseQr = async (): Promise<NeteaseQrCode> => {
    const keyPayload = await fetchJson(`${NCM}/login/qr/key?timestamp=${Date.now()}`) as { data?: { unikey?: unknown } };
    const key = typeof keyPayload.data?.unikey === 'string' ? keyPayload.data.unikey : '';
    if (!key) throw new Error('ncmapi returned no QR login key');
    const qrPayload = await fetchJson(`${NCM}/login/qr/create?key=${encodeURIComponent(key)}&qrimg=true`) as { data?: { qrimg?: unknown } };
    const image = typeof qrPayload.data?.qrimg === 'string' ? qrPayload.data.qrimg : '';
    if (!image) throw new Error('ncmapi returned no QR image');
    return { key, image };
};

export const checkNeteaseQr = async (key: string): Promise<NeteaseQrState> => {
    const payload = await fetchJson(`${NCM}/login/qr/check?key=${encodeURIComponent(key)}&timestamp=${Date.now()}`) as {
        code?: unknown;
        message?: unknown;
        cookie?: unknown;
    };
    return {
        code: typeof payload.code === 'number' ? payload.code : Number(payload.code ?? 0),
        message: typeof payload.message === 'string' ? payload.message : '',
        cookie: typeof payload.cookie === 'string' ? payload.cookie : null,
    };
};

export const loadNeteaseAccount = async (): Promise<NeteaseAccount | null> => {
    if (!session) return null;
    const payload = await fetchJson(withNeteaseSession(`${NCM}/login/status`)) as {
        data?: { profile?: { nickname?: unknown; avatarUrl?: unknown } | null };
    };
    const profile = payload.data?.profile;
    if (!profile) return null;
    return {
        nickname: typeof profile.nickname === 'string' ? profile.nickname : '',
        avatarUrl: typeof profile.avatarUrl === 'string' ? profile.avatarUrl : null,
    };
};

export const signOutNetease = async (): Promise<void> => {
    const cookie = session;
    clearNeteaseSession();
    if (!cookie) return;
    try {
        await fetch(`${NCM}/logout?cookie=${encodeURIComponent(cookie)}`);
    } catch (error) {
        console.warn('[NeteaseSession] the sign-out request failed', error);
    }
};
