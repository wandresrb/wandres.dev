// routes/usuarios/[id].tsx
export const route = {
  preload: ({ params }) => {
    getPerfil(params.id);  // se disparan
    getPosts(params.id);   // las dos
    getAvatar(params.id);  // a la vez
  },
} satisfies RouteDefinition;
