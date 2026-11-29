/*
  Translates doctor and hospital profile text into every site language and
  stores it in each row's `translations` column (see
  server/db/translations-schema.sql and server/src/lib/localize.js).

  Usage (from the server folder):
    node scripts/translate-directory.js                 # everything still missing
    node scripts/translate-directory.js --only=doctors  # or --only=hospitals
    node scripts/translate-directory.js --lang=hi,bn    # just these languages
    node scripts/translate-directory.js --slug=dr-kiran-arora --force
    node scripts/translate-directory.js --dry-run       # count work, no API calls

  Resumable: a language already stored for a row is skipped unless --force,
  so re-running after an interruption, or after adding new doctors, only
  translates what's missing. Each language is saved as soon as it's done.

  After editing a profile's English text, re-run with --slug=<slug> --force
  so its translations don't go stale.

  Needs ANTHROPIC_API_KEY in server/.env (or an `ant auth login` profile),
  plus SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.
*/
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const { createClient } = require('@supabase/supabase-js');
const { LANGUAGES, DOCTOR_FIELDS, HOSPITAL_FIELDS } = require('../src/lib/localize');

const LANGUAGE_NAMES = {
  es: 'Spanish',
  fr: 'French',
  ar: 'Arabic',
  pt: 'Portuguese',
  ru: 'Russian',
  uz: 'Uzbek (Latin script)',
  bn: 'Bengali (Bangla)',
  hi: 'Hindi',
};

const MODEL = 'claude-opus-5-5';

// --- arguments -------------------------------------------------------------
const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, '').split('=');
    return [key, value ?? true];
  })
);
const languages = args.lang ? String(args.lang).split(',').filter((l) => LANGUAGES.includes(l)) : LANGUAGES;
const tables = args.only ? [String(args.only)] : ['doctors', 'hospitals'];
const concurrency = Math.max(1, parseInt(args.concurrency, 10) || 4);
const force = Boolean(args.force);
const dryRun = Boolean(args['dry-run']);

const FIELDS = { doctors: DOCTOR_FIELDS, hospitals: HOSPITAL_FIELDS };

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const anthropic = dryRun ? null : new Anthropic();

const SYSTEM_PROMPT = `You translate the profile text of doctors and hospitals on Mendsure, a medical-travel website that helps international patients get treatment in India. Patients and their families read these profiles to choose a doctor or hospital.

Translate the JSON values you are given into the requested language, accurately and in natural, patient-friendly wording — the way a professional medical translator writing for that country's readers would put it.

Rules:
- Keep proper names in their original Latin-script form: people, hospitals, clinics, universities, medical colleges, societies, journals, awards' official names, companies and brand names (e.g. "Fortis Memorial Research Institute", "AIIMS", "Padma Shri").
- Keep degree and credential abbreviations unchanged (MBBS, MD, MS, DM, MCh, DNB, FRCS, MRCOG, FACC, ...); you may translate the subject in brackets after them, e.g. "MD (Obstetrics & Gynaecology)".
- Keep all numbers, years, counts and units exactly.
- Use correct standard medical terminology in the target language.
- Do not add, drop, summarise or explain anything. Same facts, same order.
- Return exactly the same keys. Where a value is a list, return a list with the same number of items, in the same order, one translated item per original item.`;

// --- helpers ---------------------------------------------------------------
const hasValue = (value) =>
  Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value.trim() !== '';

function sourceFields(row, fields) {
  return Object.fromEntries(fields.filter((f) => hasValue(row[f])).map((f) => [f, row[f]]));
}

function schemaFor(source) {
  const properties = {};
  for (const [key, value] of Object.entries(source)) {
    properties[key] = Array.isArray(value)
      ? { type: 'array', items: { type: 'string' } }
      : { type: 'string' };
  }
  return { type: 'object', properties, required: Object.keys(source), additionalProperties: false };
}

// Checks the model returned every key, and lists of the right length.
function validate(source, result) {
  for (const [key, value] of Object.entries(source)) {
    const out = result?.[key];
    if (Array.isArray(value)) {
      if (!Array.isArray(out) || out.length !== value.length) return `"${key}" list length mismatch`;
    } else if (typeof out !== 'string' || !out.trim()) {
      return `"${key}" missing`;
    }
  }
  return null;
}

async function translate(source, lang, label) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const stream = anthropic.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: schemaFor(source) } },
      // Server-side fallback: if a safety classifier declines (a false
      // positive is possible on medical text), another model continues.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Translate into ${LANGUAGE_NAMES[lang]}.\n\n${JSON.stringify(source, null, 2)}`,
        },
      ],
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === 'refusal') {
      console.warn(`  ! ${label} [${lang}] declined (${message.stop_details?.category ?? 'unknown'}) — skipped`);
      return null;
    }
    if (message.stop_reason === 'max_tokens') {
      console.warn(`  ! ${label} [${lang}] output cut off — retrying`);
      continue;
    }

    const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      console.warn(`  ! ${label} [${lang}] unparseable reply (attempt ${attempt})`);
      continue;
    }
    const problem = validate(source, parsed);
    if (!problem) return parsed;
    console.warn(`  ! ${label} [${lang}] ${problem} (attempt ${attempt})`);
  }
  console.warn(`  ! ${label} [${lang}] failed after 3 attempts — skipped`);
  return null;
}

// Small worker pool: `concurrency` rows in flight at once; each row's
// languages run one after another so its saves never race each other.
async function runPool(items, worker) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next];
        next += 1;
        await worker(item);
      }
    })
  );
}

// --- main ------------------------------------------------------------------
async function processTable(table) {
  let query = supabase.from(table).select(`id, slug, ${FIELDS[table].join(', ')}, translations`);
  if (args.slug) query = query.eq('slug', String(args.slug));
  const { data: rows, error } = await query;
  if (error) {
    if (/translations/i.test(error.message)) {
      throw new Error(`The ${table}.translations column is missing — run server/db/translations-schema.sql in Supabase first.`);
    }
    throw error;
  }

  const jobs = rows
    .map((row) => {
      const source = sourceFields(row, FIELDS[table]);
      const todo = languages.filter((lang) => force || !row.translations?.[lang]);
      return { row, source, todo };
    })
    .filter((job) => Object.keys(job.source).length > 0 && job.todo.length > 0);

  const total = jobs.reduce((sum, job) => sum + job.todo.length, 0);
  console.log(`${table}: ${jobs.length} of ${rows.length} rows need work — ${total} translations`);
  if (dryRun || total === 0) return { done: 0, failed: 0 };

  let done = 0;
  let failed = 0;
  await runPool(jobs, async ({ row, source, todo }) => {
    const translations = { ...(row.translations || {}) };
    for (const lang of todo) {
      const result = await translate(source, lang, `${table}/${row.slug}`);
      if (!result) {
        failed += 1;
        continue;
      }
      translations[lang] = result;
      const { error: saveError } = await supabase.from(table).update({ translations }).eq('id', row.id);
      if (saveError) {
        console.warn(`  ! ${table}/${row.slug} [${lang}] save failed: ${saveError.message}`);
        failed += 1;
        continue;
      }
      done += 1;
      console.log(`  ✓ ${table}/${row.slug} [${lang}]  (${done + failed}/${total})`);
    }
  });
  return { done, failed };
}

(async () => {
  let done = 0;
  let failed = 0;
  for (const table of tables) {
    const result = await processTable(table);
    done += result.done;
    failed += result.failed;
  }
  if (!dryRun) console.log(`\nFinished: ${done} translations saved, ${failed} failed (re-run to retry those).`);
})().catch((err) => {
  console.error(err.message || err);
  process.exitCode = 1;
});
