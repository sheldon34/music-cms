#!/usr/bin/env node
/**
 * Optional migration helper: fetches public content from the legacy Spring Boot backend
 * (if still online) and writes a Sanity-importable NDJSON file.
 *
 * Usage:
 *   LEGACY_API_BASE_URL=https://music-0o1i.onrender.com/api node scripts/migrate-from-legacy.mjs
 *   npx sanity dataset import sanity/seed/legacy-export.ndjson production --replace
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = (process.env.LEGACY_API_BASE_URL || 'https://music-0o1i.onrender.com/api').replace(/\/+$/, '');
const outputPath = path.resolve(process.cwd(), 'sanity/seed/legacy-export.ndjson');

const fetchJson = async (endpoint) => {
  const res = await fetch(`${baseUrl}${endpoint}`, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    throw new Error(`GET ${endpoint} failed with HTTP ${res.status}`);
  }
  return res.json();
};

const safeId = (prefix, rawId, index) => {
  const cleaned = String(rawId ?? index + 1)
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-');
  return `${prefix}-${cleaned || index + 1}`;
};

const main = async () => {
  const [events, merch, tracks] = await Promise.all([
    fetchJson('/events/getAll'),
    fetchJson('/merchandise/getAll'),
    fetchJson('/track/getAll'),
  ]);

  const docs = [];

  if (Array.isArray(tracks)) {
    tracks.forEach((t, i) => {
      docs.push({
        _id: safeId('legacy-track', t.id ?? t.trackId, i),
        _type: 'track',
        title: t.title || undefined,
        artist: t.artist || 'DJ PimPim',
        type: String(t.type || 'YOUTUBE').toUpperCase(),
        storageUrl: String(t.storageUrl || '').trim(),
        videoId: t.videoId ? String(t.videoId) : undefined,
        thumbnailUrl: t.thumbnailUrl || undefined,
        sortOrder: i + 1,
      });
    });
  }

  if (Array.isArray(events)) {
    events.forEach((e, i) => {
      docs.push({
        _id: safeId('legacy-event', e.id, i),
        _type: 'event',
        title: String(e.title || 'Untitled Event'),
        venueName: String(e.venueName || ''),
        location: String(e.location || ''),
        startDate: String(e.startDate || '').slice(0, 10),
        status: String(e.status || 'UPCOMING').toUpperCase(),
        ticketLink: e.ticketLink || undefined,
        imageUrl: e.imageUrl || undefined,
        locationLongitude: typeof e.locationLongitude === 'number' ? e.locationLongitude : undefined,
        locationLatitude: typeof e.locationLatitude === 'number' ? e.locationLatitude : undefined,
      });
    });
  }

  if (Array.isArray(merch)) {
    merch.forEach((m, i) => {
      docs.push({
        _id: safeId('legacy-merch', m.merchandiseId, i),
        _type: 'merchandise',
        merchandiseName: String(m.merchandiseName || 'Merch Item'),
        merchandisePrice: String(m.merchandisePrice || ''),
        merchandiseImg: m.merchandiseImg || undefined,
        merchandiseDetail: m.merchandiseDetail || '',
        sortOrder: i + 1,
      });
    });
  }

  const ndjson = docs.map((d) => JSON.stringify(d)).join('\n') + '\n';
  await fs.writeFile(outputPath, ndjson, 'utf8');
  console.log(`Exported ${docs.length} documents to ${outputPath}`);
};

main().catch((err) => {
  console.error('Legacy export failed:', err.message);
  process.exit(1);
});
