import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder, type ImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { isSanityConfigured, sanityApiVersion, sanityDataset, sanityProjectId } from './env';

let cachedClient: SanityClient | null = null;
let cachedImageBuilder: ImageUrlBuilder | null = null;

/**
 * Public read-only Sanity client.
 * - Uses `perspective: 'published'` so draft documents are never exposed publicly.
 * - Never includes an API token in browser code.
 */
export const getSanityClient = (): SanityClient | null => {
  if (!isSanityConfigured()) return null;

  if (!cachedClient) {
    cachedClient = createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: sanityApiVersion,
      useCdn: true,
      perspective: 'published',
    });
  }

  return cachedClient;
};

const getImageBuilder = (): ImageUrlBuilder | null => {
  const client = getSanityClient();
  if (!client) return null;

  if (!cachedImageBuilder) {
    cachedImageBuilder = createImageUrlBuilder(client);
  }

  return cachedImageBuilder;
};

export const urlFor = (source: SanityImageSource | null | undefined): string => {
  if (!source) return '';
  const builder = getImageBuilder();
  if (!builder) return '';

  try {
    return builder.image(source).auto('format').fit('max').url();
  } catch {
    return '';
  }
};
