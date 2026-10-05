import type { Block } from 'payload'

export const HomePage: Block = {
  slug: 'homePage',
  interfaceName: 'HomePageBlock',
  labels: {
    singular: 'Home page',
    plural: 'Home pages',
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Welcome',
      fields: [
        {
          name: 'portrait',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'welcomeHeading',
          type: 'text',
          label: 'Heading',
          required: true,
          defaultValue: 'Welcome,',
        },
        {
          name: 'welcomeText',
          type: 'textarea',
          label: 'Introduction',
          required: true,
        },
      ],
    },
    {
      name: 'services',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      labels: {
        singular: 'Service',
        plural: 'Services',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'detail',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          label: 'Link',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Contact',
      fields: [
        {
          name: 'phone',
          type: 'text',
          required: true,
        },
        {
          name: 'email',
          type: 'email',
          required: true,
        },
        {
          name: 'location',
          type: 'text',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'aboutLabel',
              type: 'text',
              label: 'About label',
              required: true,
              defaultValue: 'About me.',
            },
            {
              name: 'aboutUrl',
              type: 'text',
              label: 'About link',
              required: true,
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'bookingLabel',
              type: 'text',
              label: 'Booking label',
              required: true,
              defaultValue: 'Book a Session',
            },
            {
              name: 'bookingUrl',
              type: 'text',
              label: 'Booking link',
              required: true,
            },
          ],
        },
      ],
    },
  ],
}
