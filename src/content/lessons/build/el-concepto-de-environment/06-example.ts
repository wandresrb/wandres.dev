// vite.config.ts
export default defineConfig({
  environments: {
    client: {},                                   // el navegador, por defecto
    ssr: {
      consumer: 'server',
      resolve: { conditions: ['node', 'import'] },
    },
    workerd: {
      consumer: 'server',
      resolve: { conditions: ['workerd', 'worker', 'browser', 'import'] },
    },
  },
})
