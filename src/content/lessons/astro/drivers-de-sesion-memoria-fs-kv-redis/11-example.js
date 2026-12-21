// astro.config.mjs
session: { driver: { entrypoint: new URL('./src/session-driver.ts', import.meta.url) } }
