import { bindings, defineConfig, exports, triggers } from "cf/config";

export default defineConfig(({ mode }) => ({
  worker: {
    name: "wandres-dev",
    compatibilityDate: "2026-09-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    previewUrls: false,
    observability: {
      enabled: true,
      headSamplingRate: 1,
    },
    domains: ["wandres.dev"],
    triggers: [triggers.scheduled({ schedule: "*/10 * * * *" })],
    env: {
      BETTER_AUTH_URL: bindings.text(
        mode === "development"
          ? "http://localhost:4321"
          : "https://wandres.dev",
      ),
      NATIVE_CLIENT_ID: bindings.text(
        mode === "development" ? "wandres-desktop-dev" : "wandres-desktop",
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
      GITHUB_APP_SLUG: bindings.text("wandres-dev"),
      METRICS: bindings.analyticsEngineDataset({
        name: "wandres_learning_prod",
      }),
      DB: bindings.d1({
        name: "wandres-prod",
        id: "ef9dbf7d-0599-44bb-b9a3-61fba531c89f",
      }),
      HYPERDRIVE: bindings.hyperdrive({
        id: "10c9d90cd24548ca9ec721d17e96d092",
        dev: {
          connectionString: "postgres://wandres:wandres@127.0.0.1:5432/wandres",
        },
      }),
      FILES: bindings.r2({ name: "wandres-files" }),
      EMAIL: bindings.sendEmail({
        allowedSenderAddresses: ["no-responder@wandres.dev"],
      }),
      JOBS: bindings.queue({ name: "wandres-jobs" }),
      USER_HUB: bindings.durableObject({
        worker: "wandres-dev",
        exportName: "LiveHub",
      }),
      AUTH_LIMIT: bindings.rateLimit({
        namespace: "1001",
        simple: { limit: 20, period: 60 },
      }),
      API_LIMIT: bindings.rateLimit({
        namespace: "1002",
        simple: { limit: 120, period: 60 },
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
