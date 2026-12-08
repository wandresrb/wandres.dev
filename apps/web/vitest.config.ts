import { getViteConfig } from "astro/config";
import type { ConfigEnv, Plugin, PluginOption } from "vite";

const isWorkerPlugin = (p: PluginOption) =>
  !!p &&
  typeof p === "object" &&
  "name" in p &&
  (p as Plugin).name.startsWith("vite-plugin-cloudflare");

const withoutWorker = (plugins: PluginOption[]): PluginOption[] =>
  plugins.flatMap((p) =>
    Array.isArray(p) ? withoutWorker(p) : isWorkerPlugin(p) ? [] : [p],
  );

const astroConfig = getViteConfig({
  test: {
    environment: "happy-dom",
    include: ["src/**/*.ui.test.tsx"],
    setupFiles: ["src/ui-test-setup.ts"],
    server: { deps: { inline: [/solid-js/, /@solidjs/] } },
  },
  resolve: { conditions: ["browser", "development"] },
});

export default async (env: ConfigEnv) => {
  const config = await astroConfig(env);
  return { ...config, plugins: withoutWorker(config.plugins ?? []) };
};
