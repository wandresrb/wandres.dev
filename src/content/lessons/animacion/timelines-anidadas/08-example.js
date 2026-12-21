// Todos los hijos directos.
maestra.getChildren(false);

// Todos los descendientes, recursivamente, incluidos tweens y timelines.
maestra.getChildren(true);

// Solo los tweens, sin las timelines.
maestra.getChildren(true, true, false);

// Los hijos que afectan a un objetivo concreto.
maestra.getTweensOf('.titular', true);
