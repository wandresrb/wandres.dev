server: {
  host: true,        // escucha en todas las interfaces, accesible desde la LAN
  port: 5173,
  strictPort: true,  // falla si el puerto esta ocupado en vez de saltar
  open: "/panel",    // abre el navegador directamente en esa ruta
  warmup: {
    clientFiles: ["./src/main.ts", "./src/App.vue"],
  },
}
