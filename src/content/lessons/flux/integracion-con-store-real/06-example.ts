it('muestra los usuarios que llegan del servidor', async () => {
  renderWithProviders(<PanelUsuarios />)
  expect(screen.getByRole('status', { name: /cargando/i })).toBeInTheDocument()
  expect(await screen.findByText('Ada')).toBeInTheDocument()
  expect(screen.queryByRole('status', { name: /cargando/i })).not.toBeInTheDocument()
})
