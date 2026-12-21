// vite.config.ts: varios entornos, un solo grafo y un solo motor
export default defineConfig({
  environments: {
    client: { build: { target: "es2022" } },
    ssr: { resolve: { conditions: ["node"] } },
    edge: { resolve: { conditions: ["worker"] } },
  },
});
