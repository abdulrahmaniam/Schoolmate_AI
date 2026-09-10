import React, {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {env, isSupabaseConfigured} from '../config/env';
import {initialSchoolData} from '../data/schoolData';
import {supabase} from '../lib/supabase';
import {
  AnswerResult,
  ContentSnapshot,
  Conversation,
  SchoolContent,
  SectionKey,
  UserSettings,
} from '../types';
import {answerQuestion} from '../services/assistant';
import {
  loadDraftContent,
  loadPublishedContent,
  publishDraft,
  saveDraftSection,
} from '../services/contentRepository';
import {localStore} from '../services/storage';

const defaultSettings: UserSettings = {
  voiceResponses: true,
  speechSpeed: 'normal',
};

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const newConversation = (): Conversation => {
  const now = new Date().toISOString();
  return {
    id: makeId('conversation'),
    title: 'New conversation',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
};

interface AppContextValue {
  loading: boolean;
  published: ContentSnapshot;
  draft: ContentSnapshot;
  conversations: Conversation[];
  currentConversation: Conversation;
  settings: UserSettings;
  isAdmin: boolean;
  supabaseReady: boolean;
  refreshPublished: () => Promise<void>;
  ask: (question: string) => Promise<AnswerResult>;
  preview: (question: string) => Promise<AnswerResult>;
  startConversation: () => void;
  openConversation: (id: string) => void;
  clearCurrentConversation: () => void;
  clearAllHistory: () => Promise<void>;
  updateSettings: (next: UserSettings) => Promise<void>;
  signInAdmin: (email: string, password: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveSection: <K extends SectionKey>(
    key: K,
    content: SchoolContent[K],
  ) => Promise<void>;
  publish: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({children}: PropsWithChildren) {
  const seed = useMemo(
    () => ({...initialSchoolData, schoolSlug: env.schoolSlug}),
    [],
  );
  const [loading, setLoading] = useState(true);
  const [published, setPublished] = useState<ContentSnapshot>(seed);
  const [draft, setDraft] = useState<ContentSnapshot>(seed);
  const [conversations, setConversations] = useState<Conversation[]>([
    newConversation(),
  ]);
  const [currentId, setCurrentId] = useState('');
  const [settings, setSettings] = useState(defaultSettings);
  const [isAdmin, setIsAdmin] = useState(false);

  const verifyAdmin = useCallback(async (userId?: string) => {
    if (!supabase || !userId) {
      setIsAdmin(false);
      return false;
    }
    const {data, error} = await supabase
      .from('app_admins')
      .select('user_id')
      .eq('user_id', userId)
      .eq('school_slug', env.schoolSlug)
      .maybeSingle();
    const allowed = !error && Boolean(data);
    setIsAdmin(allowed);
    return allowed;
  }, []);

  useEffect(() => {
    let alive = true;
    const initialize = async () => {
      const [nextPublished, storedConversations, storedSettings] =
        await Promise.all([
          loadPublishedContent(),
          localStore.getConversations(),
          localStore.getSettings(),
        ]);
      const nextConversations = storedConversations?.length
        ? storedConversations
        : [newConversation()];
      if (!alive) {
        return;
      }
      setPublished(nextPublished);
      setDraft(nextPublished);
      setConversations(nextConversations);
      setCurrentId(nextConversations[0].id);
      setSettings(storedSettings ?? defaultSettings);

      if (supabase) {
        const {data} = await supabase.auth.getSession();
        if (alive) {
          const allowed = await verifyAdmin(data.session?.user.id);
          if (allowed) {
            setDraft(await loadDraftContent());
          }
        }
      }
      if (alive) {
        setLoading(false);
      }
    };
    initialize();

    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      verifyAdmin(session?.user.id);
    });
    return () => {
      alive = false;
      subscription?.data.subscription.unsubscribe();
    };
  }, [verifyAdmin]);

  const persistConversations = useCallback((next: Conversation[]) => {
    setConversations(next);
    localStore.setConversations(next).catch(() => undefined);
  }, []);

  const currentConversation =
    conversations.find(item => item.id === currentId) ??
    conversations[0] ??
    newConversation();

  const ask = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim().slice(0, 500);
      if (!question) {
        return {answer: '', source: 'fallback'} as AnswerResult;
      }
      const now = new Date().toISOString();
      const userMessage = {
        id: makeId('message'),
        role: 'user' as const,
        text: question,
        createdAt: now,
      };
      const activeId = currentConversation.id;
      const withQuestion = conversations.map(item =>
        item.id === activeId
          ? {
              ...item,
              title:
                item.messages.length === 0
                  ? question.slice(0, 42)
                  : item.title,
              updatedAt: now,
              messages: [...item.messages, userMessage],
            }
          : item,
      );
      persistConversations(withQuestion);

      const result = await answerQuestion(question, published.content);
      const answeredAt = new Date().toISOString();
      const withAnswer = withQuestion.map(item =>
        item.id === activeId
          ? {
              ...item,
              updatedAt: answeredAt,
              messages: [
                ...item.messages,
                {
                  id: makeId('message'),
                  role: 'assistant' as const,
                  text: result.answer,
                  createdAt: answeredAt,
                  source: result.source,
                },
              ],
            }
          : item,
      );
      persistConversations(withAnswer);
      return result;
    },
    [conversations, currentConversation.id, persistConversations, published.content],
  );

  const preview = useCallback((question: string) => {
    const previewContent = {
      ...draft.content,
      faqs: draft.content.faqs.map(item => ({...item, status: 'published' as const})),
    };
    return answerQuestion(question.trim().slice(0, 500), previewContent);
  }, [draft.content]);

  const startConversation = useCallback(() => {
    const created = newConversation();
    persistConversations([created, ...conversations]);
    setCurrentId(created.id);
  }, [conversations, persistConversations]);

  const clearCurrentConversation = useCallback(() => {
    const now = new Date().toISOString();
    persistConversations(
      conversations.map(item =>
        item.id === currentConversation.id
          ? {...item, title: 'New conversation', messages: [], updatedAt: now}
          : item,
      ),
    );
  }, [conversations, currentConversation.id, persistConversations]);

  const clearAllHistory = useCallback(async () => {
    const created = newConversation();
    setConversations([created]);
    setCurrentId(created.id);
    await localStore.clearConversations();
  }, []);

  const updateSettings = useCallback(async (next: UserSettings) => {
    setSettings(next);
    await localStore.setSettings(next);
  }, []);

  const refreshPublished = useCallback(async () => {
    const next = await loadPublishedContent();
    setPublished(next);
  }, []);

  const signInAdmin = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error('Add your Supabase project details before admin login.');
      }
      const {data, error} = await supabase.auth.signInWithPassword({email, password});
      if (error || !data.user) {
        throw new Error('The email or password is incorrect.');
      }
      if (!(await verifyAdmin(data.user.id))) {
        await supabase.auth.signOut();
        throw new Error('This account is not approved as a school administrator.');
      }
      setDraft(await loadDraftContent());
    },
    [verifyAdmin],
  );

  const signOutAdmin = useCallback(async () => {
    await supabase?.auth.signOut();
    setIsAdmin(false);
  }, []);

  const saveSection = useCallback(
    async <K extends SectionKey>(key: K, content: SchoolContent[K]) => {
      if (!isAdmin) {
        throw new Error('Admin access is required.');
      }
      setDraft(await saveDraftSection(draft, key, content));
    },
    [draft, isAdmin],
  );

  const publish = useCallback(async () => {
    if (!isAdmin) {
      throw new Error('Admin access is required.');
    }
    const next = await publishDraft(draft);
    setPublished(next);
    setDraft(next);
  }, [draft, isAdmin]);

  return (
    <AppContext.Provider
      value={{
        loading,
        published,
        draft,
        conversations,
        currentConversation,
        settings,
        isAdmin,
        supabaseReady: isSupabaseConfigured,
        refreshPublished,
        ask,
        preview,
        startConversation,
        openConversation: setCurrentId,
        clearCurrentConversation,
        clearAllHistory,
        updateSettings,
        signInAdmin,
        signOutAdmin,
        saveSection,
        publish,
      }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return value;
}
