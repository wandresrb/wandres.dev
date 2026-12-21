import { query, createAsync } from "@solidjs/router";

const getUsuario = query(async (id: string) => {
  "use server"; // este cuerpo solo corre en el servidor
  return db.usuarios.find(id);
}, "usuario");

function Perfil(props: { id: string }) {
  const usuario = createAsync(() => getUsuario(props.id));
  return <span>{usuario()?.nombre}</span>;
}
