export default defineConfig({
  optimizeDeps: {
    exclude: ["@acme/ui"],              // tu paquete: fuente viva, con HMR
    include: ["@acme/ui > react-icons"], // su dep CJS: empaquetada aparte
  },
});
