// El "waterfall" tipico de una SPA de contenido
// 1. GET /            -> HTML de 2 KB (un div vacio)
// 2. GET /index.js    -> 180 KB de framework mas app
// 3. parse y compile  -> unos 250 ms de CPU en un movil medio
// 4. execute y render -> construye el DOM que el HTML ya podria traer
// 5. hydrate          -> reengancha listeners y dispara el TBT
// Resultado: el usuario ve el texto tarde y lo puede tocar aun mas tarde
