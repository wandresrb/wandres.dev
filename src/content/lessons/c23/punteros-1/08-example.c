int *p = nullptr;         // no apunta a nada, explícito y seguro
if (p != nullptr) *p = 5; // comprueba antes de dereferenciar

int *malo;                // MAL: puntero "salvaje": apunta a basura
// *malo = 5;             // comportamiento indefinido: crash o corrupción
