# SchoolMate AI working rules

- Before making changes in a new work session, read `C:\Users\LENOVO\Desktop\SchoolMate_AI_Complete_Requirements.pdf` completely and compare the requested work with it.
- Treat the PDF as the approved product scope. Ask Abdul Rahman before adding product features outside it.
- Keep the application professional, light, friendly and clearly presented as a school digital receptionist.
- Keep official school facts centralized. User answers must use published data; admin preview may use draft data.
- Check local approved knowledge before using external AI. Never fabricate school-specific facts.
- Never place GroqCloud or other external AI keys, Supabase secret keys, or service-role keys in the mobile app, repository, interface, logs, or chat. The mobile app may use only a Supabase publishable key.
- User chat must answer only school-related questions supported by published school knowledge. If published knowledge does not support an answer, return the approved unavailable-information response instead of using general knowledge.
- Enable RLS on every exposed Supabase table and verify administrator membership by `auth.uid()`, never user-editable metadata.
- Preserve the Draft -> Save -> Preview -> Publish workflow.
- Store user chat history on the device. The initial user experience must not require login.
- Do not build, launch, emulate, or run the application unless Abdul Rahman asks. He currently owns runtime testing and APK generation.
