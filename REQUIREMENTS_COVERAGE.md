# Requirements coverage

This file maps the implementation to `SchoolMate_AI_Complete_Requirements.pdf`.

| Requirement area | Implementation |
| --- | --- |
| Digital school receptionist | Branded home dashboard and school-focused chat, not a generic chatbot layout |
| User structure | Home, chat, voice, school, academics, timetable, teachers, rules, achievements, contact, history and settings |
| Admin structure | Secure login, dashboard, school/academic/contact editors, collection editors, knowledge base, preview, settings and publish |
| Central school knowledge | Typed `SchoolContent`, local seed, cached published snapshot and Supabase section repository |
| School info management | Draft form covers name, logo, year, principal, mission, vision, description, timing, assembly, uniform and phone policy |
| Rules and policies | Add, edit, delete, reorder, save and publish |
| Achievements | Add, edit and delete with date, description and optional image URL |
| Teachers and departments | Complete teacher fields plus editable departments |
| Timetable | Editable day, time and subject/activity entries with day-based user view and answers |
| AI knowledge base | Category, question/topic, answer, draft/published status and last-updated timestamp |
| AI rules | Local answer matcher, server-loaded published context, strict school-only instruction and no fabricated school facts |
| Voice | Native device speech recognition, recognized question display, shared answer service and configurable TTS |
| Offline fallback | Cached published content, deterministic local answers and the required friendly connection message |
| Suggestions | All seven example questions send when tapped |
| Conversation storage | Local previous conversations, new, clear current and clear all |
| Publishing demo | Separate draft and published database tables, preview against draft, atomic publish function and immediate app state update |
| Settings | Voice responses, slow/normal/fast speech, clear history, school info and About/version |
| Security | Publishable client key, RLS, admin membership, server-only Gemini key, input limits and AI request throttling |
| Future-ready layers | Screen, context, repository, knowledge, assistant, speech and backend layers are separated |
| Three-minute demo | Home -> voice/chat -> local timing -> phone rule -> achievements is directly available |

APK generation and real-device validation remain to be completed by the project owner, as requested.
