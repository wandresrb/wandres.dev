activo: {
  invoke: {
    id: 'pista',
    src: fromCallback(({ input, sendBack }) => {
      const stream = input.stream as MediaStream
      const alTerminar = () => sendBack({ type: 'PERDIDO', motivo: 'pista revocada' })
      stream.getTracks().forEach((t) => t.addEventListener('ended', alTerminar))
      return () => {
        stream.getTracks().forEach((t) => {
          t.removeEventListener('ended', alTerminar)
          t.stop()
        })
      }
    }),
  },
}
