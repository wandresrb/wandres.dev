// La raiz es el valor por defecto; cada entorno solo declara su desviacion
export default defineConfig({
  resolve: { alias: { '@': '/src' } },   // comun a todos los entornos
  environments: {
    ssr: {
      resolve: { conditions: ['node', 'import'] },   // solo lo propio de ssr
    },
    workerd: {
      resolve: { conditions: ['workerd', 'worker', 'browser'] },
    },
  },
})
