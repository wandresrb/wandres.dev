listarPosts: builder.query<Post[], void>({
  query: () => "posts",
  transformResponse: (crudo: { data: PostRemoto[] }) => crudo.data.map(aPost),
  transformErrorResponse: (error) => ({
    codigo: error.status,
    mensaje: "no se pudieron cargar los posts",
  }),
  providesTags: (r) => [
    ...(r ?? []).map((p) => ({ type: "Post" as const, id: p.id })),
    { type: "Post" as const, id: "LIST" },
  ],
}),
