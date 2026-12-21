import { init, loadRemote } from "@module-federation/runtime";

init({
  name: "host",
  remotes: [
    { name: "remoteUI", entry: "https://cdn.example.com/remoteUI/mf-manifest.json" },
  ],
});

const { default: Boton } = await loadRemote("remoteUI/Boton");
