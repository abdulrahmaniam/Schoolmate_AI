import AsyncStorage from '@react-native-async-storage/async-storage';

import {ContentSnapshot, Conversation, UserSettings} from '../types';

const keys = {
  published: 'schoolmate.published.v1',
  draft: 'schoolmate.draft.v1',
  conversations: 'schoolmate.conversations.v1',
  settings: 'schoolmate.settings.v1',
};

async function read<T>(key: string): Promise<T | null> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : null;
  } catch {
    return null;
  }
}

async function write<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const localStore = {
  getPublished: () => read<ContentSnapshot>(keys.published),
  setPublished: (snapshot: ContentSnapshot) => write(keys.published, snapshot),
  getDraft: () => read<ContentSnapshot>(keys.draft),
  setDraft: (snapshot: ContentSnapshot) => write(keys.draft, snapshot),
  getConversations: () => read<Conversation[]>(keys.conversations),
  setConversations: (items: Conversation[]) => write(keys.conversations, items),
  getSettings: () => read<UserSettings>(keys.settings),
  setSettings: (settings: UserSettings) => write(keys.settings, settings),
  clearConversations: () => AsyncStorage.removeItem(keys.conversations),
};
