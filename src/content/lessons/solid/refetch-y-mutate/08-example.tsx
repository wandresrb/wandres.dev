const [perfil, { mutate }] = createResource(traerPerfil);

// fija el valor local a mano, sin peticion alguna
mutate({ nombre: "Ada", rol: "admin" });

// o transforma el valor previo
mutate((p) => ({ ...p!, rol: "editor" }));
