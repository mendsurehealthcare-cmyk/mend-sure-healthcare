/*
  Serving doctor and hospital text in the visitor's language.

  Each row carries a `translations` jsonb column shaped
  { "<lang>": { "<field>": value } } (see server/db/translations-schema.sql),
  filled by server/scripts/translate-directory.js. A request with ?lang=hi
  gets the Hindi values laid over the English columns; anything not yet
  translated falls back to English, so a half-translated directory still
  renders completely. The translations object itself is never sent to the
  browser — only the one language asked for, already merged in.
*/

// Every site language except English (client/src/i18n.js).
const LANGUAGES = ['es', 'fr', 'ar', 'pt', 'ru', 'uz', 'bn', 'hi'];

// The free-text fields worth translating. Names (people, hospitals,
// institutions), cities, addresses and filter keys (specialty, department)
// stay as they are.
const DOCTOR_FIELDS = ['designation', 'bio', 'education', 'awards', 'career_history', 'publications'];
const HOSPITAL_FIELDS = ['description', 'timings', 'hospital_type', 'ownership', 'departments'];

// A validated language code from ?lang=, or null for English / unknown.
function requestLanguage(req) {
  const lang = String(req.query.lang || '').toLowerCase();
  return LANGUAGES.includes(lang) ? lang : null;
}

const hasValue = (value) =>
  Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value.trim() !== '';

// Overlays `translated` onto `row` for the given fields, then removes the
// raw translation data. `translated` may be undefined (nothing to overlay).
function applyTranslation(row, fields, translated) {
  if (!row) return row;
  const out = { ...row };
  delete out.translations;
  if (translated && typeof translated === 'object') {
    for (const field of fields) {
      // Only swap in a translation for a field the row actually has, so a
      // stale translation can't resurrect text that was since removed.
      if (hasValue(translated[field]) && hasValue(row[field])) out[field] = translated[field];
    }
  }
  return out;
}

// For rows fetched with the whole `translations` column (detail routes and
// the hospital list).
function localizeRow(row, fields, lang) {
  return applyTranslation(row, fields, lang ? row?.translations?.[lang] : undefined);
}

// True when an error comes from the translations column not existing yet,
// i.e. translations-schema.sql hasn't been run — callers retry without it.
function isMissingTranslationsColumn(error) {
  return Boolean(error && /translations/i.test(error.message || ''));
}

module.exports = {
  LANGUAGES,
  DOCTOR_FIELDS,
  HOSPITAL_FIELDS,
  requestLanguage,
  applyTranslation,
  localizeRow,
  isMissingTranslationsColumn,
};
