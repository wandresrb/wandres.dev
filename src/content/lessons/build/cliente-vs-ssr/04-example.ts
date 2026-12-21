// Controlar la frontera de externalizacion en SSR
export default defineConfig({
  ssr: {
    noExternal: ["paquete-solo-esm"], // forzar a empaquetar este
    external: ["pesado-nativo"],       // forzar a dejar este fuera
    target: "node",
  },
});
