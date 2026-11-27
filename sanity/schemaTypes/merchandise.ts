import { defineField, defineType } from 'sanity';

export const merchandiseType = defineType({
  name: 'merchandise',
  title: 'Merchandise',
  type: 'document',
  fields: [
    defineField({
      name: 'merchandiseName',
      title: 'Product Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'merchandisePrice',
      title: 'Price',
      type: 'string',
      initialValue: 'Ksh ',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Product Image (Uploaded)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'merchandiseImg',
      title: 'External Image URL (Fallback)',
      type: 'url',
    }),
    defineField({
      name: 'merchandiseDetail',
      title: 'Product Details',
      type: 'text',
      rows: 3,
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
      title: 'merchandiseName',
      subtitle: 'merchandisePrice',
      media: 'image',
    },
  },
});
