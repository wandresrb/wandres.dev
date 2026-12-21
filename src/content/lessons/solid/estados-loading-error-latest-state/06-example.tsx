// loading es true exactamente cuando state es "pending" o "refreshing"
const cargando = () => usuario.state === "pending" || usuario.state === "refreshing";
