import { defineField, defineType } from 'sanity';

export const trackType = defineType({
  name: 'track',
  title: 'Music & Releases',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Track Title',
      type: 'string',
      description: 'Display title for the release. If omitted for YouTube/Spotify, metadata is fetched automatically.',
    }),
    defineField({
      name: 'artist',
      title: 'Artist',
      type: 'string',
      initialValue: 'DJ PimPim',
    }),
    defineField({
      name: 'type',
      title: 'Source Type',
      type: 'string',
      options: {
        list: [
          { title: 'YouTube', value: 'YOUTUBE' },
          { title: 'Spotify', value: 'SPOTIFY' },
          { title: 'MP3 / Direct Audio or Video', value: 'MP3' },
        ],
        layout: 'radio',
      },
      initialValue: 'YOUTUBE',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'storageUrl',
      title: 'Stream / External URL',
      type: 'string',
      description: 'YouTube URL/ID, Spotify track/playlist URL, or direct MP3/MP4 URL.',
    }),
    defineField({
      name: 'mediaFile',
      title: 'Uploaded Audio / Video File',
      type: 'file',
      options: { accept: 'audio/*,video/*' },
      description: 'Optional MP3/audio/video file uploaded directly to Sanity (used if Stream URL is empty).',
    }),
    defineField({
      name: 'videoId',
      title: 'Video / External ID',
      type: 'string',
      description: 'Optional YouTube video ID or external identifier.',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Cover Artwork (Uploaded)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'thumbnailUrl',
      title: 'External Thumbnail URL (Fallback)',
      type: 'url',
    }),
    defineField({
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first.',
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'sortOrderAsc',
      by: [
        { field: 'sortOrder', direction: 'asc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
  ],
  preview: {
    select: {
      title: 'title',
      artist: 'artist',
      type: 'type',
      media: 'thumbnail',
    },
    prepare({ title, artist, type, media }) {
      return {
        title: title || 'Untitled Release',
        subtitle: [type, artist].filter(Boolean).join(' • '),
        media,
      };
    },
  },
});
