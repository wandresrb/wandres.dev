import { createEntityAdapter } from "@reduxjs/toolkit";

const adaptador = createEntityAdapter<Post>({ sortComparer: (a, b) => b.creadoEn - a.creadoEn });
const estadoInicial = adaptador.getInitialState();

listarPosts: builder.query<ReturnType<typeof adaptador.getInitialState>, void>({
  query: () => "posts",
  transformResponse: (crudo: { data: PostRemoto[] }) =>
    adaptador.setAll(estadoInicial, crudo.data.map(aPost)),
  providesTags: (r) => [
    ...(r?.ids ?? []).map((id) => ({ type: "Post" as const, id: String(id) })),
    { type: "Post" as const, id: "LIST" },
  ],
}),
