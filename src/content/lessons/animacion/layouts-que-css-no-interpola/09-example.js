const estado = Flip.getState(".panel, .panel .tarjeta");

reorganizar();

Flip.from(estado, { nested: true, duration: 0.6, absolute: true });
