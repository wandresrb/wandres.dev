// Un W-caracter: identidad propia mas los dos vecinos declarados al nacer
const wchar = {
  id: { sitio: 7, reloj: 42 },      // unico, inmutable, jamas reutilizado
  valor: "a",
  visible: true,                     // el borrado solo apaga este indicador
  anterior: { sitio: 3, reloj: 9 },  // vecino izquierdo en el momento de crearse
  siguiente: { sitio: 0, reloj: 0 }  // vecino derecho, aqui la marca de fin
};
