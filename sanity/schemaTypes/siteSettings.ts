import { defineField, defineType } from 'sanity';

export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Site & DJ Settings',
  type: 'document',
  fieldsets: [
    { name: 'branding', title: 'DJ Profile & Branding', options: { collapsible: true, collapsed: false } },
    { name: 'hero', title: 'Homepage Hero', options: { collapsible: true, collapsed: false } },
    { name: 'sections', title: 'Section Headings', options: { collapsible: true, collapsed: true } },
    { name: 'contact', title: 'Contact & Booking', options: { collapsible: true, collapsed: false } },
    { name: 'socials', title: 'Social Media Links', options: { collapsible: true, collapsed: false } },
    { name: 'seo', title: 'General Website Settings', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({
      name: 'artistName',
      title: 'DJ / Artist Name',
      type: 'string',
      fieldset: 'branding',
      initialValue: 'DJ PIMPIM',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'managementLabel',
      title: 'Management / Brand Tagline',
      type: 'string',
      fieldset: 'branding',
      initialValue: 'Global Management',
    }),
    defineField({
      name: 'bio',
      title: 'DJ Bio / About',
      type: 'text',
      rows: 3,
      fieldset: 'branding',
      description: 'Short biography or press summary for DJ PimPim.',
    }),
    defineField({
      name: 'profileImage',
      title: 'DJ Profile Image',
      type: 'image',
      fieldset: 'branding',
      options: { hotspot: true },
    }),

    // Homepage Hero
    defineField({
      name: 'heroTitle',
      title: 'Hero Display Title',
      type: 'string',
      fieldset: 'hero',
      initialValue: 'DJ PIMPIM',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Hero Subtitle',
      type: 'string',
      fieldset: 'hero',
      initialValue: 'World Tour',
    }),
    defineField({
      name: 'heroVideoFile',
      title: 'Hero Background Video (Uploaded File)',
      type: 'file',
      fieldset: 'hero',
      options: { accept: 'video/*' },
      description: 'Optional uploaded MP4/WebM video. Takes priority over Hero Video URL when set.',
    }),
    defineField({
      name: 'heroVideoUrl',
      title: 'Hero Background Video URL',
      type: 'url',
      fieldset: 'hero',
      initialValue: 'https://videos.pexels.com/video-files/2022395/2022395-hd_1920_1080_30fps.mp4',
    }),
    defineField({
      name: 'heroPosterImage',
      title: 'Hero Poster Image (Uploaded)',
      type: 'image',
      fieldset: 'hero',
      options: { hotspot: true },
    }),
    defineField({
      name: 'heroPosterUrl',
      title: 'Hero Poster Image URL (Fallback)',
      type: 'url',
      fieldset: 'hero',
      initialValue: 'https://images.unsplash.com/photo-1571266028243-371695063ad6?q=80&w=2070&auto=format&fit=crop',
    }),
    defineField({
      name: 'listenNowLabel',
      title: 'Primary Hero Button Label',
      type: 'string',
      fieldset: 'hero',
      initialValue: 'Listen Now',
    }),
    defineField({
      name: 'tourDatesLabel',
      title: 'Secondary Hero Button Label',
      type: 'string',
      fieldset: 'hero',
      initialValue: 'Tour Dates',
    }),

    // Section Headings
    defineField({
      name: 'musicHeadingPrimary',
      title: 'Music Heading (Line 1)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'LATEST',
    }),
    defineField({
      name: 'musicHeadingAccent',
      title: 'Music Heading (Accent)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'RELEASES',
    }),
    defineField({
      name: 'tourHeadingPrimary',
      title: 'Tour Heading (Primary)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'TOUR',
    }),
    defineField({
      name: 'tourHeadingAccent',
      title: 'Tour Heading (Accent)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'DATES',
    }),
    defineField({
      name: 'merchHeadingPrimary',
      title: 'Merch Heading (Primary)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'OFFICIAL',
    }),
    defineField({
      name: 'merchHeadingAccent',
      title: 'Merch Heading (Accent)',
      type: 'string',
      fieldset: 'sections',
      initialValue: 'MERCH',
    }),

    // Contact & Booking
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp Ordering Number',
      type: 'string',
      fieldset: 'contact',
      initialValue: '254700000000',
      description: 'Country code + phone digits only (no + or spaces), used for "Order via WhatsApp" on merch.',
    }),
    defineField({
      name: 'bookingEmail',
      title: 'Booking Email',
      type: 'string',
      fieldset: 'contact',
    }),
    defineField({
      name: 'bookingPhone',
      title: 'Booking Phone',
      type: 'string',
      fieldset: 'contact',
    }),

    // Social Media Links
    defineField({
      name: 'instagramUrl',
      title: 'Instagram URL',
      type: 'url',
      fieldset: 'socials',
    }),
    defineField({
      name: 'youtubeUrl',
      title: 'YouTube URL',
      type: 'url',
      fieldset: 'socials',
    }),
    defineField({
      name: 'spotifyUrl',
      title: 'Spotify URL',
      type: 'url',
      fieldset: 'socials',
    }),

    // SEO / General Website Settings
    defineField({
      name: 'siteTitle',
      title: 'Browser Tab Title',
      type: 'string',
      fieldset: 'seo',
      initialValue: 'DJ PimPim | Official Site',
    }),
    defineField({
      name: 'siteDescription',
      title: 'Site Description',
      type: 'text',
      rows: 2,
      fieldset: 'seo',
      initialValue: 'Official website for DJ PimPim featuring tour dates, music, and merchandise.',
    }),
    defineField({
      name: 'copyrightName',
      title: 'Copyright Holder',
      type: 'string',
      fieldset: 'seo',
      initialValue: 'DJ PimPim',
    }),
  ],
  preview: {
    select: {
      title: 'artistName',
      subtitle: 'heroSubtitle',
      media: 'profileImage',
    },
    prepare({ title, subtitle, media }) {
      return {
        title: title || 'Site & DJ Settings',
        subtitle: subtitle || 'Global settings, hero, contact & socials',
        media,
      };
    },
  },
});
