revalidate: getUsuario.keyFor(id);   // solo ese usuario
revalidate: getUsuario.key;          // todos los usuarios
revalidate: [getTodos.key, getUsuario.keyFor(id)]; // varias claves
