// forma simplificada de lo que hace @astrojs/react
export default function react() {
  return {
    name: '@astrojs/react',
    hooks: {
      'astro:config:setup': ({ addRenderer, updateConfig }) => {
        addRenderer({
          name: '@astrojs/react',
          clientEntrypoint: '@astrojs/react/client.js',
          serverEntrypoint: '@astrojs/react/server.js',
        });
        updateConfig({ vite: { /* plugin que compila JSX */ } });
      },
    },
  };
}
