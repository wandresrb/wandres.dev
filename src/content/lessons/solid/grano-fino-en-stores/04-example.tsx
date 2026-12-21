function Nombre() {
  return <span>{estado.usuario.nombre}</span>;
}
function Edad() {
  return <span>{estado.usuario.edad}</span>;
}

// Ambos leen del mismo store, pero hojas distintas:
setEstado("usuario", "edad", 37); // actualiza solo <Edad/>, no <Nombre/>
