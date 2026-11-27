const readEnv = (key: string): string => {
  const viteEnv = typeof import.meta !== 'undefined' ? (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env : undefined;
  const nodeEnv = typeof process !== 'undefined' ? process.env : undefined;
  return String(viteEnv?.[key] ?? nodeEnv?.[key] ?? '').trim();
};

export const sanityProjectId =
  readEnv('VITE_SANITY_PROJECT_ID') || readEnv('SANITY_STUDIO_PROJECT_ID');

export const sanityDataset =
  readEnv('VITE_SANITY_DATASET') || readEnv('SANITY_STUDIO_DATASET') || 'production';

export const sanityApiVersion =
  readEnv('VITE_SANITY_API_VERSION') || '2025-02-19';

/**
 * Sanity project IDs only contain lowercase alphanumeric characters and hyphens.
 * Treat empty values or template placeholders as unconfigured.
 */
export const isSanityConfigured = (): boolean => {
  if (!sanityProjectId) return false;
  if (sanityProjectId.includes('your_') || sanityProjectId === 'placeholder') return false;
  return /^[a-z0-9-]+$/.test(sanityProjectId);
};
