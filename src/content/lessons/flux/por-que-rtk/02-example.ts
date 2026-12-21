// Redux clasico: cuatro piezas para un contador
// 1) constantes de tipo
const INCREMENTAR = "contador/incrementar";
const SUMAR = "contador/sumar";

// 2) action creators a mano
const incrementar = () => ({ type: INCREMENTAR });
const sumar = (n: number) => ({ type: SUMAR, payload: n });

// 3) reducer con switch y 4) actualizacion inmutable por spread
interface Estado { valor: number }
const inicial: Estado = { valor: 0 };

function contador(estado = inicial, accion: any): Estado {
  switch (accion.type) {
    case INCREMENTAR:
      return { ...estado, valor: estado.valor + 1 };
    case SUMAR:
      return { ...estado, valor: estado.valor + accion.payload };
    default:
      return estado;
  }
}
