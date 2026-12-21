// src/routes/usuarios/[id].tsx  ->  /usuarios/:id
import { useParams } from "@solidjs/router";

export default function Usuario() {
  const params = useParams();
  return <h1>Usuario {params.id}</h1>;
}
