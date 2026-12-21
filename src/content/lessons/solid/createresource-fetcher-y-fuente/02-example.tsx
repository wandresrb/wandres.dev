import { createResource } from "solid-js";

async function traerPerfil(): Promise<Perfil> {
  const res = await fetch("/api/perfil");
  return res.json();
}

const [perfil] = createResource(traerPerfil);
// perfil() es undefined hasta que la promesa resuelve; despues es el Perfil
