function useRecurso(url: string) {
  const [estado, enviar] = useReducer(reducer, { status: 'inactivo' })

  useEffect(() => {
    if (estado.status !== 'cargando') return          // efecto de ENTRADA en un solo estado
    const ac = new AbortController()
    fetch(url, { signal: ac.signal })
      .then((r) => r.json())
      .then((datos) => enviar({ type: 'RESUELTO', datos }))
      .catch((e) => { if (e.name !== 'AbortError') enviar({ type: 'FALLADO', error: String(e) }) })
    return () => ac.abort()                            // efecto de SALIDA: cancelacion estructurada
  }, [estado.status, estado.status === 'cargando' ? estado.intento : 0, url])

  return [estado, enviar] as const
}
