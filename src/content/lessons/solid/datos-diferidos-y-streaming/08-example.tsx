export const route = {
  preload({ params }) {
    void getProducto(params.id); // critico, en vuelo
    void getResenas(params.id);  // diferido, en vuelo: podra streamear
  },
} satisfies RouteDefinition;
