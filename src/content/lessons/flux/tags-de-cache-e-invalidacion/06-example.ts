crearPost: builder.mutation<Post, NuevoPost>({
  query: (cuerpo) => ({ url: "posts", method: "POST", body: cuerpo }),
  invalidatesTags: [{ type: "Post", id: "LIST" }],
}),

editarPost: builder.mutation<Post, Post>({
  query: (post) => ({ url: `posts/${post.id}`, method: "PUT", body: post }),
  invalidatesTags: (_resultado, error, post) =>
    error ? [] : [{ type: "Post", id: post.id }],
}),

borrarPost: builder.mutation<void, string>({
  query: (id) => ({ url: `posts/${id}`, method: "DELETE" }),
  invalidatesTags: (_resultado, _error, id) => [
    { type: "Post", id },
    { type: "Post", id: "LIST" },
  ],
}),
