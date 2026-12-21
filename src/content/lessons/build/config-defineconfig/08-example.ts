export default defineConfig({
  environments: {
    client: {
      resolve: { conditions: ["browser"] },
    },
    ssr: {
      resolve: { conditions: ["node", "module"] },
    },
  },
})
