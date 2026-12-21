// vite.config.ts
export default defineConfig({
  builder: {
    async buildApp(builder) {
      await builder.build(builder.environments.client)
      await builder.build(builder.environments.ssr)
      await builder.build(builder.environments.workerd)
    },
  },
})
