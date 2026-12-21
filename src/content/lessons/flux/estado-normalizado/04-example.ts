// Uno-a-muchos: el comentario apunta a su post por id.
type Comentario = { id: string; texto: string; postId: string }

// Muchos-a-muchos: arrays de ids en ambos lados, nada anidado.
type Post = { id: string; texto: string; etiquetaIds: string[] }
type Etiqueta = { id: string; nombre: string; postIds: string[] }
