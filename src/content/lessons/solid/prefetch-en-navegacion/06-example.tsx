// Global: activa el prefetch por intencion en toda la app
<Router preload={true}>{/* rutas */}</Router>

// Local: este enlace NO prefetcha, aunque el router lo haga por defecto
<A href="/informe-pesado" preload={false}>Informe</A>
