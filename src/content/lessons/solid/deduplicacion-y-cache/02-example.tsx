// Ingenuo: cada Perfil dispara su propia peticion, sin coordinacion
async function Perfil(props: { id: string }) {
  const res = await fetch(`/api/usuarios/${props.id}`);
  const usuario = await res.json();
  return <h1>{usuario.nombre}</h1>;
}
// Tres <Perfil id="7" /> = tres peticiones identicas
