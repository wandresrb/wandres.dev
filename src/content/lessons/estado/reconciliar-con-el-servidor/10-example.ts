onSuccess: () => {
  invalidar(["comentarios", postId]); // la lista directa
  invalidar(["post", postId]);          // el contador de comentarios
  invalidar(["feed"]);                  // el feed de actividad global
},
