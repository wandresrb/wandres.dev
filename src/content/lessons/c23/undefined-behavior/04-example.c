int f(int x) {
    if (x + 1 < x)          // desbordamiento con signo es UB...
        return manejar_overflow();  // ...así que el compilador asume
    return normal(x);               // que x+1 < x NUNCA es cierto
}
// el compilador ELIMINA la comprobación entera: "eso no puede pasar"
