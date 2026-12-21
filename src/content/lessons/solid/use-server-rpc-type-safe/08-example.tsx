import { query, createAsync } from "@solidjs/router";

const getPerfil = query(async (id: string) => {
  "use server";
  return db.usuarios.find(id);      // toca la base de datos; jamas viaja al navegador
}, "perfil");

function Perfil(props: { id: string }) {
  const perfil = createAsync(() => getPerfil(props.id));   // consumo reactivo, tipado
  return <span>{perfil()?.nombre}</span>;
}
