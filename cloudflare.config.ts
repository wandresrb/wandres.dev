import { bindings, defineConfig, exports, triggers } from "cf/config";

// La rama dev se publica como el Preview "dev" de este Worker, con sus propios
// recursos: D1 wandres-preview y Hyperdrive a la rama dev de Neon.
const PREVIEW_HOST_SUFFIX = "-wandres-dev.wandresrb.workers.dev";
const PREVIEW_URL = `https://dev${PREVIEW_HOST_SUFFIX}`;

export default defineConfig(({ mode, isPreview }) => ({
  worker: {
    name: "wandres-dev",
    compatibilityDate: "2026-09-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    previewUrls: true,
    observability: {
      enabled: true,
      headSamplingRate: 1,
    },
    domains: ["wandres.dev"],
    // Los Previews no aceptan triggers: el cron corre solo en producción.
    ...(isPreview
      ? {}
      : { triggers: [triggers.scheduled({ schedule: "*/10 * * * *" })] }),
    env: {
      BETTER_AUTH_URL: bindings.text(
        mode === "development"
          ? "http://localhost:4321"
          : isPreview
            ? PREVIEW_URL
            : "https://wandres.dev",
      ),
      NATIVE_CLIENT_ID: bindings.text(
        mode === "development" || isPreview
          ? "wandres-desktop-dev"
          : "wandres-desktop",
      ),
      BETTER_AUTH_SECRET: bindings.secret(),
      GITHUB_CLIENT_ID: bindings.secret(),
      GITHUB_CLIENT_SECRET: bindings.secret(),
      GITLAB_CLIENT_ID: bindings.secret(),
      GITLAB_CLIENT_SECRET: bindings.secret(),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      GITHUB_APP_CLIENT_ID: bindings.secret(),
      GITHUB_APP_CLIENT_SECRET: bindings.secret(),
      GITHUB_TOKEN_KEY: bindings.secret(),
      EMAIL_FROM: bindings.text("no-responder@wandres.dev"),
      ADMIN_EMAIL: bindings.text("wandresrb@proton.me"),
      // Cada Preview (dev, feat/*) inicia sesión en su propia URL.
      ...(isPreview
        ? { PREVIEW_HOST_SUFFIX: bindings.text(PREVIEW_HOST_SUFFIX) }
        : {}),
      GITHUB_APP_SLUG: bindings.text("wandres-dev"),
      METRICS: bindings.analyticsEngineDataset({
        name: isPreview ? "wandres_learning_preview" : "wandres_learning_prod",
      }),
      DB: isPreview
        ? bindings.d1({
            name: "wandres-preview",
            id: "98b81f8d-94d7-43c9-a074-0d30c74dbb6c",
          })
        : bindings.d1({
            name: "wandres-prod",
            id: "ef9dbf7d-0599-44bb-b9a3-61fba531c89f",
          }),
      HYPERDRIVE: bindings.hyperdrive({
        id: isPreview
          ? "fd355a6ba8bf4fee98a47075f00f58fe"
          : "10c9d90cd24548ca9ec721d17e96d092",
        dev: {
          connectionString: "postgres://wandres:wandres@127.0.0.1:5432/wandres",
        },
      }),
      EMAIL: bindings.sendEmail({
        allowedSenderAddresses: ["no-responder@wandres.dev"],
      }),
      AUTH_LIMIT: bindings.rateLimit({
        namespace: isPreview ? "1003" : "1001",
        simple: { limit: 20, period: 60 },
      }),
      API_LIMIT: bindings.rateLimit({
        namespace: isPreview ? "1004" : "1002",
        simple: { limit: 120, period: 60 },
      }),
      // Producción solamente: R2 y la cola no las usa el código todavía, y
      // este binding apunta al Durable Object de producción, no al del Preview.
      ...(isPreview
        ? {}
        : {
            FILES: bindings.r2({ name: "wandres-files" }),
            JOBS: bindings.queue({ name: "wandres-jobs" }),
            USER_HUB: bindings.durableObject({
              worker: "wandres-dev",
              exportName: "LiveHub",
            }),
          }),
    },
    exports: {
      UserHub: exports.durableObject({
        renamedTo: "LiveHub",
        state: "renamed",
      }),
      LiveHub: exports.durableObject({ storage: "sqlite" }),
    },
  },
}));
