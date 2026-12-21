// Forma segunda: el campo derivado escondido entre campos legitimos.
type Usuario = {
  nombre: string
  apellido: string
  nombreCompleto: string // derivado: envejece en cuanto se edite cualquiera de los dos
}

// Forma tercera: el derivado transitivo, calculado una vez con argumentos ya caducados.
const [etiquetaRol, setEtiquetaRol] = useState(() => describirRol(usuario.rol))
