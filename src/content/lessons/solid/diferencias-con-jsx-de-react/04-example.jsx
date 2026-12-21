// objeto: cada clave se activa segun su booleano
<button classList={{ activo: seleccionado(), grande: esGrande() }} />

// namespace: una unica clase, mismo efecto
<button class:activo={seleccionado()} />
