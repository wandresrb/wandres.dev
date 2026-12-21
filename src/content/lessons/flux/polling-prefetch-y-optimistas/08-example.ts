editarPost: builder.mutation<Post, Post>({
  query: (post) => ({ url: `posts/${post.id}`, method: "PUT", body: post }),
  async onQueryStarted(post, { dispatch, queryFulfilled }) {
    const parcheLista = dispatch(
      api.util.updateQueryData("listarPosts", undefined, (borrador) => {
        const previo = borrador.entities[post.id];
        if (previo) previo.titulo = post.titulo;
      }),
    );
    const parcheDetalle = dispatch(
      api.util.updateQueryData("obtenerPost", post.id, (borrador) => {
        borrador.titulo = post.titulo;
      }),
    );
    try {
      await queryFulfilled;
    } catch {
      parcheLista.undo();
      parcheDetalle.undo();
    }
  },
  invalidatesTags: (_r, error, post) =>
    error ? [] : [{ type: "Post", id: post.id }],
}),
