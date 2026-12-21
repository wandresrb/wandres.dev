export const route = {
  preload({ params, location, intent }) {
    void getProducto(params.id);
    if (intent === "navigate") void getResenas(params.id); // extra solo al navegar de verdad
  },
} satisfies RouteDefinition;
