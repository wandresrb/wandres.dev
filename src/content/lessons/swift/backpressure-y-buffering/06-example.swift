let paginas = AsyncStream(unfolding: {
    await api.siguientePagina()      // no se pide la siguiente hasta consumir esta
})
