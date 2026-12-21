// las primitivas que ya conoces, ahora sobre un servidor real
const getUsuario = query((id: number) => listarUsuario(id), "usuario");
const usuario = createAsync(() => getUsuario(props.id));
