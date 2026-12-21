// Con global_navigator activo (por fecha o por flag):
console.log(typeof navigator);     // "object"
console.log(navigator.userAgent);  // "Cloudflare-Workers"
// Sin ese comportamiento, navigator no existe y el acceso lanzaria.
