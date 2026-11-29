-- Stores translated text for doctor and hospital profiles, so the site can
-- show them in the visitor's chosen language.
--
-- Shape: { "<language code>": { "<field>": <translated value>, ... }, ... }
-- e.g.   { "hi": { "designation": "...", "bio": "...", "education": ["..."] } }
--
-- Language codes match client/src/i18n.js (es, fr, ar, pt, ru, uz, bn, hi).
-- English stays in the normal columns; a language or field missing here
-- simply falls back to English. Filled by server/scripts/translate-directory.js.
--
-- Run once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
-- Safe to run more than once.

alter table doctors add column if not exists translations jsonb not null default '{}'::jsonb;
alter table hospitals add column if not exists translations jsonb not null default '{}'::jsonb;
