'astro:config:setup': ({ addWatchFile }) => {
  addWatchFile(new URL('./datos.json', import.meta.url));
},
