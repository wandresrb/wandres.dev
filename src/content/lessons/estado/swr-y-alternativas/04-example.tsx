import { useSWRConfig } from "swr";

function BotonRefrescar() {
  const { mutate } = useSWRConfig();
  // revalida la clave tras un cambio: el invalidateQueries de SWR
  return <button onClick={() => mutate("/api/usuario/1")}>refrescar</button>;
}
