// Cascada: dos estados sincronizados a mano, tres rondas por interaccion.
const [lineas, setLineas] = useState<Linea[]>([])
const [total, setTotal] = useState(0)
const [envioGratis, setEnvioGratis] = useState(false)
useEffect(() => { setTotal(lineas.reduce((s, l) => s + l.precio, 0)) }, [lineas])
useEffect(() => { setEnvioGratis(total > 50) }, [total])

// Sin cascada: una sola fuente y dos consecuencias derivadas en la lectura.
const [lineas, setLineas] = useState<Linea[]>([])
const total = lineas.reduce((s, l) => s + l.precio, 0)
const envioGratis = total > 50
