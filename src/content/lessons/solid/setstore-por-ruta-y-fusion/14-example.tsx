const [caja, setCaja] = createStore({ ancho: 100, alto: 100, margen: 8 });

setCaja(["ancho", "alto"], 0);            // ambas a 0 en una escritura
setCaja(["ancho", "alto", "margen"], 0);  // restablece las tres de golpe
setCaja(["ancho", "alto"], (v) => v * 2); // duplica las dos hermanas
