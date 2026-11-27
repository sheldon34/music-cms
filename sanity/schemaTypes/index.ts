import { eventType } from './event';
import { merchandiseType } from './merchandise';
import { siteSettingsType } from './siteSettings';
import { trackType } from './track';

export const singletonTypes = new Set<string>(['siteSettings']);

export const schemaTypes = [
  siteSettingsType,
  trackType,
  eventType,
  merchandiseType,
];
