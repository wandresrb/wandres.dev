// Dos recorridos y un array intermedio con todos los activos.
const lento = usuarios.filter((u) => u.activo).filter((u) => u.pais === 'ES')

// Un recorrido y ningun intermedio: sigma_p(sigma_q(T)) = sigma_{p y q}(T).
const rapido = usuarios.filter((u) => u.activo && u.pais === 'ES')
