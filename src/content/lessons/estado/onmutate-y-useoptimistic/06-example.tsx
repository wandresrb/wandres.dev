const [valorOptimista, agregarOptimista] = useOptimistic(estadoReal, reductor);
// agregarOptimista solo surte efecto dentro de una accion o de useTransition.
// Fuera de ese contexto, React no tiene ningun "pendiente" al que atar la
// capa optimista, y el cambio se ignora en la practica.
