_el$.$$click = manejar;        // handler como propiedad, no addEventListener
_$delegateEvents(["click"]);    // un unico listener global, registrado una vez
