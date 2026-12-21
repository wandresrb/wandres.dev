import { fromCallback } from 'xstate'
import { QueryObserver } from '@tanstack/query-core'

const observarPedido = fromCallback(({ input, sendBack }: any) => {
  const observer = new QueryObserver(qc, { queryKey: ['pedido', input.id] })
  return observer.subscribe((r) => {
    if (r.isSuccess) sendBack({ type: 'PEDIDO_ACTUALIZADO', datos: r.data })
    if (r.isError) sendBack({ type: 'PEDIDO_FALLO', error: r.error })
  })
})
