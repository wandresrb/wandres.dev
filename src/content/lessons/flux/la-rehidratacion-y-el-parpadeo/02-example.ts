// Zustand: una bandera que distingue los tres estados posibles.
function useHidratado() {
  const [listo, setListo] = useState(usePreferencias.persist.hasHydrated())
  useEffect(() => {
    const fin = usePreferencias.persist.onFinishHydration(() => setListo(true))
    return fin
  }, [])
  return listo
}
