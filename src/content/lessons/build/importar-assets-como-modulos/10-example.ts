// Mapa perezoso: ruta -> funcion que importa bajo demanda
const posts = import.meta.glob("./posts/*.md");

// Eager mas solo la URL de cada asset
const icons = import.meta.glob("./icons/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});
// icons["./icons/home.svg"] === "/assets/home.a1b2c3.svg"
