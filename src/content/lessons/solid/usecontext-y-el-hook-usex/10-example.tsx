// El consumidor ya no toca el contexto: solo el hook, sin comprobar nada.
function Avatar() {
  const sesion = useSesion(); // garantizado y no nulo
  return <img src={sesion.usuario.avatar} alt={sesion.usuario.nombre} />;
}
