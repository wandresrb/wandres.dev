// La migracion inserta un elemento por defecto en una lista
const migrar = (doc) => doc.lista.push({ nombre: "General", color: "gris" });

// Ejecutada en cuatro dispositivos sin conexion entre ellos
// resultado tras fusionar: cuatro elementos identicos y ninguno de mas
doc.lista.length; // 4

// Y si en lugar de una lista fuese un registro
const migrarCampo = (doc) => { doc.prioridad = "normal"; };
// cuatro escrituras concurrentes del mismo valor sobre la misma clave:
// con multivalor quedan cuatro versiones en conflicto sobre un campo
// que ninguna persona ha tocado jamas
