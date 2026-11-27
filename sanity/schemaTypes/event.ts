import { defineField, defineType } from 'sanity';

export const eventType = defineType({
  name: 'event',
  title: 'Tour Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Event Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'venueName',
      title: 'Venue Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'City / Location',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'startDate',
      title: 'Event Date',
      type: 'date',
      options: {
        dateFormat: 'YYYY-MM-DD',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Upcoming', value: 'UPCOMING' },
          { title: 'Sold Out', value: 'SOLD_OUT' },
          { title: 'Cancelled', value: 'CANCELLED' },
          { title: 'Past', value: 'PAST' },
        ],
        layout: 'dropdown',
      },
      initialValue: 'UPCOMING',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'ticketLink',
      title: 'Ticket Link',
      type: 'url',
    }),
    defineField({
      name: 'image',
      title: 'Event Poster / Image (Uploaded)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'imageUrl',
      title: 'External Image URL (Fallback)',
      type: 'url',
    }),
    defineField({
      name: 'locationLongitude',
      title: 'Longitude (optional)',
      type: 'number',
    }),
    defineField({
      name: 'locationLatitude',
      title: 'Latitude (optional)',
      type: 'number',
    }),
  ],
  orderings: [
    {
      title: 'Event Date (Soonest first)',
      name: 'startDateAsc',
      by: [{ field: 'startDate', direction: 'asc' }],
    },
    {
      title: 'Event Date (Latest first)',
      name: 'startDateDesc',
      by: [{ field: 'startDate', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      date: 'startDate',
      location: 'location',
      status: 'status',
      media: 'image',
    },
    prepare({ title, date, location, status, media }) {
      return {
        title: title || 'Untitled Event',
        subtitle: [date, location, status].filter(Boolean).join(' • '),
        media,
      };
    },
  },
});
