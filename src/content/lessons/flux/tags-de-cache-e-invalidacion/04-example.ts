listarPosts: builder.query<Post[], void>({
  query: () => "posts",
  providesTags: (resultado) => etiquetasDeLista(resultado),
}),

obtenerPost: builder.query<Post, string>({
  query: (id) => `posts/${id}`,
  providesTags: (_resultado, _error, id) => [{ type: "Post", id }],
}),

postsDeAutor: builder.query<Post[], string>({
  query: (autorId) => `autores/${autorId}/posts`,
  providesTags: (resultado, _error, autorId) => [
    ...(resultado ?? []).map((p) => ({ type: "Post" as const, id: p.id })),
    { type: "Post" as const, id: `AUTOR-${autorId}` },
  ],
}),
