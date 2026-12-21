// La ruta declara su preload; los datos empiezan a viajar antes del render
export const route = {
  preload: ({ params }) => getNota(params.id),
};
