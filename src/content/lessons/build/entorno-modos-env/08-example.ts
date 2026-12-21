export default defineConfig({
  envPrefix: ["VITE_", "PUBLIC_"], // amplia el prefijo publico, con criterio
  define: {
    // OJO: reemplazo textual literal, hay que serializar el valor
    __APP_VERSION__: JSON.stringify("1.4.0"),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
})
