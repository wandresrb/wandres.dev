// Tanto el host como cada remote declaran lo que comparten.
new ModuleFederationPlugin({
  name: "host",
  shared: {
    react: { singleton: true, requiredVersion: "^19.0.0" },
    "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
  },
});
