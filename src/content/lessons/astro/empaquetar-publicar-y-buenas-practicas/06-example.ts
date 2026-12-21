import { envField } from 'astro/config';

'astro:config:setup': ({ updateConfig }) => {
  updateConfig({
    env: {
      schema: {
        MI_API_KEY: envField.string({ context: 'server', access: 'secret' }),
      },
    },
  });
},
