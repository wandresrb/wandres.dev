const crudo = unwrap(state);
crudo.usuario.nombre = "Grace"; // muta el store por debajo, SIN notificar
// state.usuario.nombre ya vale "Grace", pero el DOM sigue mostrando "Ada"
