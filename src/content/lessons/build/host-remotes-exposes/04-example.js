// Config del HOST: declara a quien consume y donde esta
new ModuleFederationPlugin({
  name: "host",
  remotes: {
    remoteUI: "remoteUI@https://cdn.example.com/remoteUI/remoteEntry.js",
  },
  shared: { react: { singleton: true } },
});
