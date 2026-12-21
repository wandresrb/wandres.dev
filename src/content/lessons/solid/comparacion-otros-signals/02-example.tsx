// El MISMO contador, cuatro sintaxis de lectura distintas:
count();          // Solid y Angular: llamada a funcion
count.value;      // Preact: acceso a una propiedad .value
pedido.total;     // MobX: propiedad transparente interceptada por un proxy
count.get();      // TC39 Signal.State: un metodo get explicito
