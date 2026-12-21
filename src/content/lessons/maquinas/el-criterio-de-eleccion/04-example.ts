// mismo contrato, cero dependencias: la frontera es la unidad de reversibilidad
export function useFlujoPedidoSinMotor(): Flujo {
  const [fase, despachar] = useReducer(transicion, 'inactivo' as FasePedido)
  return {
    fase,
    enviar: (e) => despachar(e),
    puede: (t) => transicion(fase, { type: t } as EventoPedido) !== fase,
  }
}
