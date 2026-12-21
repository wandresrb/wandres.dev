// CLIENTE: la frontera fusiona el estado antes del primer render
<QueryClientProvider client={obtenerCliente()}>
  <HydrationBoundary state={estadoDeshidratado}>
    <Pagina />
  </HydrationBoundary>
</QueryClientProvider>
