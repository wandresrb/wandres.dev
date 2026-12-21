const contratos = {
  states: {
    vacio: () => {
      expect(pantalla.getByRole('button', { name: 'Pagar' })).toBeDisabled()
      expect(pantalla.queryByText(/error/i)).toBeNull()
    },
    listo: () => {
      expect(pantalla.getByRole('button', { name: 'Pagar' })).toBeEnabled()
    },
    pagando: () => {
      expect(pantalla.getByRole('progressbar')).toBeVisible()
    },
    fallo: () => {
      expect(pantalla.getByRole('alert')).toHaveTextContent(/no se pudo cobrar/i)
      expect(pantalla.getByRole('button', { name: 'Reintentar' })).toBeEnabled()
    },
  },
  events: {
    ANADIR: async () => {
      await usuario.click(pantalla.getByRole('button', { name: 'Anadir' }))
    },
    PAGAR: async () => {
      await usuario.click(pantalla.getByRole('button', { name: 'Pagar' }))
    },
    REINTENTAR: async () => {
      await usuario.click(pantalla.getByRole('button', { name: 'Reintentar' }))
    },
  },
}
