IDBKeyRange.only(7);                       // igualdad exacta
IDBKeyRange.lowerBound(fechaInicio);       // desde ahi hacia arriba
IDBKeyRange.upperBound(fechaFin, true);    // hasta ahi, sin incluirlo
IDBKeyRange.bound(desde, hasta, false, true); // intervalo semiabierto

// Prefijo de cadena: un punto de codigo altisimo como techo
const porNombre = IDBKeyRange.bound("mar", "mar\uffff");

// Prefijo de clave compuesta: un array vacio ordena despues de toda cadena
const deLaLibreta = IDBKeyRange.bound(["trabajo"], ["trabajo", []]);
