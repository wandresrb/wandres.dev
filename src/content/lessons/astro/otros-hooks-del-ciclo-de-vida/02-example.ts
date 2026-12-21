'astro:config:done': ({ config, injectTypes, logger }) => {
  logger.info(`salida final: ${config.output}`);
  injectTypes({
    filename: 'tipos.d.ts',
    content: `declare module 'virtual:mi-integracion' {
  export const saludo: string;
}`,
  });
},
