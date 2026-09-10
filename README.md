# SchoolMate AI

SchoolMate AI is an Android digital receptionist for a school. It answers approved school questions locally when possible, supports text and voice, stores chat history on the device, and gives approved administrators a draft, preview and publish workflow.

## Stack

- React Native and TypeScript
- Supabase Database and Auth
- Supabase Edge Function for the GroqCloud API
- Device speech recognition and text-to-speech
- AsyncStorage for offline school data, chat history and settings

## Connect your Supabase project

1. Create a Supabase project.
2. Copy `.env.example` to `.env`.
3. Add the project URL and the **publishable** key to `.env`. Never put a secret key, service-role key or GroqCloud key in this file.
4. Link the project with the Supabase CLI, then apply the migration and seed data:

```text
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push --include-seed
```

If you prefer the Dashboard, run the migration file first and `supabase/seed.sql` second in the SQL editor.

## Create the first administrator

Create the administrator in **Authentication > Users** in the Supabase Dashboard. Copy that user ID, then run this once in the SQL editor:

```sql
insert into public.app_admins (user_id, school_slug)
values ('PASTE_AUTH_USER_ID', 'abc-model-school');
```

The mobile app cannot add itself to the administrator list. That prevents a normal account from granting itself admin access.

## Configure the AI function

Set these only in **Edge Functions > Secrets** or with the Supabase CLI:

```text
StudyAI=your GroqCloud API key
GROQ_MODEL=openai/gpt-oss-20b
RATE_LIMIT_SALT=a long random private value
```

`GROQ_MODEL` is optional because the function uses `openai/gpt-oss-20b` by default. `GROQ_API_KEY` is also accepted as a fallback secret name.

Then deploy `answer-question`:

```text
npx supabase functions deploy answer-question
```

The GroqCloud key remains on Supabase. The mobile app sends the question and school identifier only. The function validates the public app key, loads published school facts directly from Supabase, limits requests, caps input and output, and returns friendly errors.

## Data flow

1. The app loads the last published school information from the local cache.
2. When online, it refreshes published sections from Supabase.
3. Known school facts are answered on the device.
4. Other school questions go to the Edge Function, which loads relevant published information from Supabase.
5. Questions without supporting published information receive a safe unavailable-information response; the AI is not called.
6. Admin edits go into draft sections. Preview uses drafts. Publish copies the drafts to public published sections in one database transaction.

## Before the demonstration

- Replace all sample school content in the admin dashboard.
- Test principal change: save, preview, publish, then ask “Who is the principal?” in user chat.
- Test voice recognition and playback on a real Android phone because availability depends on the device speech service.
- Test once with internet disabled to confirm local answers still work.
- Create a private release signing key before distributing a release APK. The template debug key must not be used for a public release.

Runtime testing and APK generation are intentionally left for the project owner.
