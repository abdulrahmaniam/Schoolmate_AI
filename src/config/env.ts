import Config from 'react-native-config';

const value = (input?: string) => input?.trim() ?? '';

export const env = {
  supabaseUrl: value(Config.SUPABASE_URL),
  supabasePublishableKey: value(Config.SUPABASE_PUBLISHABLE_KEY),
  schoolSlug: value(Config.SCHOOL_SLUG) || 'abc-model-school',
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabasePublishableKey,
);
