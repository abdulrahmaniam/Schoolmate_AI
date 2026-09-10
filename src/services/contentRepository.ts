import NetInfo from '@react-native-community/netinfo';

import {env} from '../config/env';
import {initialSchoolData} from '../data/schoolData';
import {supabase} from '../lib/supabase';
import {ContentSnapshot, SchoolContent, SectionKey} from '../types';
import {localStore} from './storage';

type SectionRow = {
  section_key: SectionKey;
  content: SchoolContent[SectionKey];
  version: number;
  updated_at: string;
};

const cloneSeed = (): ContentSnapshot =>
  JSON.parse(JSON.stringify({...initialSchoolData, schoolSlug: env.schoolSlug}));

function rowsToSnapshot(rows: SectionRow[], fallback: ContentSnapshot) {
  const next = JSON.parse(JSON.stringify(fallback)) as ContentSnapshot;
  let version = fallback.version;
  let updatedAt = fallback.updatedAt;

  rows.forEach(row => {
    next.content[row.section_key] = row.content as never;
    version = Math.max(version, row.version ?? 1);
    if (row.updated_at > updatedAt) {
      updatedAt = row.updated_at;
    }
  });

  return {...next, schoolSlug: env.schoolSlug, version, updatedAt};
}

async function canReachNetwork() {
  const state = await NetInfo.fetch();
  return state.isConnected !== false && state.isInternetReachable !== false;
}

export async function loadPublishedContent(): Promise<ContentSnapshot> {
  const cached = (await localStore.getPublished()) ?? cloneSeed();
  if (!supabase || !(await canReachNetwork())) {
    return cached;
  }

  const {data, error} = await supabase
    .from('published_sections')
    .select('section_key,content,version,updated_at')
    .eq('school_slug', env.schoolSlug);

  if (error || !data?.length) {
    return cached;
  }

  const snapshot = rowsToSnapshot(data as SectionRow[], cached);
  await localStore.setPublished(snapshot);
  return snapshot;
}

export async function loadDraftContent(): Promise<ContentSnapshot> {
  const localDraft = await localStore.getDraft();
  const fallback = localDraft ?? (await loadPublishedContent());
  if (!supabase || !(await canReachNetwork())) {
    return fallback;
  }

  const {data, error} = await supabase
    .from('draft_sections')
    .select('section_key,content,version,updated_at')
    .eq('school_slug', env.schoolSlug);

  if (error || !data?.length) {
    return fallback;
  }

  const snapshot = rowsToSnapshot(data as SectionRow[], fallback);
  await localStore.setDraft(snapshot);
  return snapshot;
}

export async function saveDraftSection<K extends SectionKey>(
  snapshot: ContentSnapshot,
  key: K,
  content: SchoolContent[K],
): Promise<ContentSnapshot> {
  const next: ContentSnapshot = {
    ...snapshot,
    updatedAt: new Date().toISOString(),
    content: {...snapshot.content, [key]: content},
  };
  await localStore.setDraft(next);

  if (supabase && (await canReachNetwork())) {
    const {error} = await supabase.from('draft_sections').upsert(
      {
        school_slug: env.schoolSlug,
        section_key: key,
        content,
        version: snapshot.version + 1,
        updated_at: next.updatedAt,
      },
      {onConflict: 'school_slug,section_key'},
    );
    if (error) {
      throw new Error('Your draft is saved on this device, but could not sync.');
    }
  }

  return next;
}

export async function publishDraft(snapshot: ContentSnapshot) {
  if (!supabase) {
    throw new Error('Connect Supabase before publishing.');
  }
  if (!(await canReachNetwork())) {
    throw new Error('Connect to the internet before publishing.');
  }

  const {error} = await supabase.rpc('publish_school_content', {
    target_school_slug: env.schoolSlug,
  });
  if (error) {
    throw new Error('Publishing was not completed. Please try again.');
  }

  const published = {
    ...snapshot,
    version: snapshot.version + 1,
    updatedAt: new Date().toISOString(),
  };
  await localStore.setPublished(published);
  return published;
}
