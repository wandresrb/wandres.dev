// ROTO: el spread lee todos los getters una vez y los congela
function Boton(props) {
  const conDefaults = { tamano: "md", ...props }; // foto, no ventana
  return <button>{conDefaults.tamano}</button>;    // no reacciona
}
