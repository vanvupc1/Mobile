import * as SecureStore from 'expo-secure-store';
import type { Session } from '@/types';

const KEY_SESSION = 'itasset_rack_session_v1';
const KEY_SAVED_SERVER = 'itasset_rack_saved_server_v1';

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY_SESSION);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session | null): Promise<void> {
  try {
    if (session?.serverUrl) {
      await SecureStore.setItemAsync(KEY_SAVED_SERVER, session.serverUrl);
    }
    if (session && session.remember) {
      await SecureStore.setItemAsync(KEY_SESSION, JSON.stringify(session));
    } else {
      await SecureStore.deleteItemAsync(KEY_SESSION);
    }
  } catch {
    // Ignore secure store errors in unsupported environments
  }
}

export async function loadSavedServer(): Promise<string> {
  try {
    return (await SecureStore.getItemAsync(KEY_SAVED_SERVER)) || '';
  } catch {
    return '';
  }
}
