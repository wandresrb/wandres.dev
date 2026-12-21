let paginas = AsyncStream(unfolding: {
    await api.siguientePagina()      // devolver nil termina el flujo
})
