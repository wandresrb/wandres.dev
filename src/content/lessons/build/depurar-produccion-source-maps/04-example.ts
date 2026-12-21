// vite.config.ts
import { sentryVitePlugin } from "@sentry/vite-plugin";

export default defineConfig({
  build: { sourcemap: "hidden" },   // genera el .map sin enlazarlo desde el .js
  plugins: [
    sentryVitePlugin({
      // inyecta debug ids, sube los .map y luego los borra del artefacto
      sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] },
    }),
  ],
});
