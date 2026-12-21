server: {
  https: { key: "./certs/key.pem", cert: "./certs/cert.pem" },
  hmr: { host: "localhost", protocol: "ws", overlay: true },
  watch: {
    ignored: ["**/coverage/**", "**/.git/**"],
  },
}
