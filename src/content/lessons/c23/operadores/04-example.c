// clásico: & tiene MENOS precedencia que ==
if (flags & MASK == 0)     // MAL: se evalúa como flags & (MASK == 0)
if ((flags & MASK) == 0)   // BIEN: lo que querías
