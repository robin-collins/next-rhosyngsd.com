import type { CollectionConfig } from 'payload'

export const ForSale: CollectionConfig = {
  slug: 'for-sale',
  admin: {
    useAsTitle: 'title',
    description: 'Puppies and dogs available for sale',
    defaultColumns: ['title', 'price', 'status', 'publishedAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) {
        return {
          status: {
            equals: 'available',
          },
        }
      }
      return true
    },
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'description',
      type: 'richText',
      required: true,
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'price',
      type: 'number',
      admin: {
        description: 'Price in GBP (leave empty if price on request)',
      },
    },
    {
      name: 'sireLink',
      type: 'text',
      admin: {
        description: 'Manual link to sire profile page (e.g., /dogs/dog-name)',
      },
    },
    {
      name: 'damLink',
      type: 'text',
      admin: {
        description: 'Manual link to dam profile page (e.g., /dogs/dog-name)',
      },
    },
    {
      name: 'dateOfBirth',
      type: 'date',
    },
    {
      name: 'sex',
      type: 'select',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Available', value: 'available' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Sold', value: 'sold' },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
  ],
}
