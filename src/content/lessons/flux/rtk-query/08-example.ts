crearPost: builder.mutation<Post, NuevoPost>({
  query: (cuerpo) => ({ url: "posts", method: "POST", body: cuerpo }),
  async onQueryStarted(cuerpo, { dispatch, queryFulfilled }) {
    const parche = dispatch(
      api.util.updateQueryData("listarPosts", undefined, (borrador) => {
        borrador.push({ id: "temporal", titulo: cuerpo.titulo });
      }),
    );
    try {
      await queryFulfilled;
    } catch {
      parche.undo(); // el servidor fallo: revierte el optimismo
    }
  },
}),
