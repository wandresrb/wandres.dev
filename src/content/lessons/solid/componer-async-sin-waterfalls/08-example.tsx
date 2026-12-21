import { query, createAsync } from "@solidjs/router";

const getUsuario = query((id: number) => fetch(`/api/u/${id}`).then((r) => r.json()), "usuario");

// en la definicion de la ruta: dispara el query antes de montar el componente
export const route = {
  preload: ({ params }) => getUsuario(Number(params.id)),
};

// en el componente: createAsync reusa el query ya en vuelo, sin cascada
function Perfil(props: { params: { id: string } }) {
  const usuario = createAsync(() => getUsuario(Number(props.params.id)));
  return <Suspense fallback={<Spinner />}><h1>{usuario().nombre}</h1></Suspense>;
}
