// Cura uno: derivar. No hay estado, no hay efecto, no hay incoherencia.
const iniciales = `${usuario.nombre[0]}${usuario.apellido[0]}`.toUpperCase()

// Cura dos: identidad. Cambiar la clave remonta el subarbol y reinicia su estado.
<FormularioPerfil key={usuario.id} usuario={usuario} />
