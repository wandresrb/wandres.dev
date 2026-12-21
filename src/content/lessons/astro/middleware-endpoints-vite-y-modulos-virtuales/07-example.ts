'astro:config:setup': ({ updateConfig }) => {
  updateConfig({
    vite: {
      plugins: [
        {
          name: 'mi-plugin-vite',
          transform(code, id) {
            // transforma modulos que coincidan con un criterio
            return null;
          },
        },
      ],
    },
  });
},
