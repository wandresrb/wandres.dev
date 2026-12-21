// Config del REMOTE: publica su catalogo bajo remoteEntry.js
new ModuleFederationPlugin({
  name: "remoteUI",
  filename: "remoteEntry.js",
  exposes: {
    "./Boton": "./src/componentes/Boton.tsx",
    "./tema": "./src/tema/index.ts",
  },
  shared: { react: { singleton: true } },
});
