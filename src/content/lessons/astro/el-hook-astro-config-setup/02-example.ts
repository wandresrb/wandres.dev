'astro:config:setup': ({ config, command, updateConfig, logger }) => {
  logger.info(`corriendo bajo el comando ${command}`);
  updateConfig({
    site: config.site ?? 'https://ejemplo.dev',
    vite: { ssr: { external: ['sharp'] } },
  });
},
