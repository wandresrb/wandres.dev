// La causa mas comun que este superpuesto detecta.
elemento.addEventListener("wheel", manejador);                    // bloquea el scroll
elemento.addEventListener("wheel", manejador, { passive: true }); // no lo bloquea
