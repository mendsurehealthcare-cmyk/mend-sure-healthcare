import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// The API serves doctor and hospital profiles in the visitor's language when
// asked (?lang=hi), falling back to English for anything not yet translated
// — see server/src/lib/localize.js. Only those endpoints take it.
const LOCALIZED_PATHS = /^\/(doctors|hospitals)(\/|\?|$)/;

function withLanguage(path, language) {
  if (!language || language === 'en' || !LOCALIZED_PATHS.test(path)) return path;
  return `${path}${path.includes('?') ? '&' : '?'}lang=${encodeURIComponent(language)}`;
}

// Small shared hook so every page doesn't repeat the same fetch/loading/error
// boilerplate. Usage: const { data, loading, error } = useApi('/treatments')
// Refetches when the site language changes, so translated content swaps in.
export function useApi(path) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  const url = withLanguage(path, language);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(`/api${url}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Request failed'))))
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}
