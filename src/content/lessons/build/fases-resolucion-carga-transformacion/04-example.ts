// La carga entrega un cuerpo; no siempre desde el disco
cargar("/src/boton.tsx")   // lee el archivo real
cargar("\0virtual:datos")  // devuelve codigo generado en memoria
cargar("/src/logo.svg")    // entrega el SVG como texto, listo para transformar
