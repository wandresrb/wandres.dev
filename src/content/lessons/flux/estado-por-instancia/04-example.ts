// Fabrica: una cache por instancia, estable a lo largo de los renders.
const crearSelectorResumen = () =>
  createSelector(
    [(s: RootState, clave: string) => s.formularios.porClave[clave]],
    (f) => (f ? resumir(f.valores) : null),
  )

// En el componente: se construye una vez por instancia montada.
const seleccionarResumen = useMemo(crearSelectorResumen, [])
const resumen = useSelector((s: RootState) => seleccionarResumen(s, clave))
