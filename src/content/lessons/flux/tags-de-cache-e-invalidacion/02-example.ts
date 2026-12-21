import type { Post } from "./tipos";

const etiquetasDeLista = (resultado: Post[] | undefined) =>
  resultado
    ? [
        ...resultado.map((p) => ({ type: "Post" as const, id: p.id })),
        { type: "Post" as const, id: "LIST" },
      ]
    : [{ type: "Post" as const, id: "LIST" }];
