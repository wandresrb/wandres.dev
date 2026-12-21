import { fromPromise } from "xstate";
import { useActor } from "@xstate/react";

const cargaPerfil = fromPromise(async () => {
  const r = await fetch("/api/perfil");
  return (await r.json()) as { nombre: string };
});

export function Perfil() {
  const [snapshot] = useActor(cargaPerfil);
  if (snapshot.status === "done") return <h2>{snapshot.output.nombre}</h2>;
  if (snapshot.status === "error") return <p>Error al cargar</p>;
  return <p>Cargando perfil...</p>;
}
