// MAL: el hijo recibe un numero congelado
<Saludo veces={count()} />

// BIEN: el hijo recibe el getter y decide cuando leer
<Saludo veces={count} />
