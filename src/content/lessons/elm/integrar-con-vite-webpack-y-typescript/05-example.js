import { Elm } from "./src/Main.elm";

const raiz = document.getElementById("panel");

const app = Elm.Main.init({
  node: raiz,
  flags: {
    apiUrl: import.meta.env.VITE_API_URL,
    usuario: null,
  },
});
