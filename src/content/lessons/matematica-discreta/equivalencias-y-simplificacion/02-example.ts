// Original
if (usuario.activo && usuario.verificado) { … }

// Su negación correcta
if (!usuario.activo || !usuario.verificado) { … }

// El error clásico: negar sin cambiar el operador
if (!usuario.activo && !usuario.verificado) { … }   // ✗ significa otra cosa
