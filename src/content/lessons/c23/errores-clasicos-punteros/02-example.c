int *salvaje;        // contiene basura: no apunta a nada conocido
// *salvaje = 42;    // UB: escritura en una direccion arbitraria

int *seguro = nullptr;  // C23: intencion explicita, sin ambiguedad
