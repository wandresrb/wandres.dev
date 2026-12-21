// Dos replicas convergen al mismo estado y ese estado viola la invariante
const plazasLibres = 1;

// Replica A, sin conexion
reservas.set("r1", { plaza: 7, usuario: "ana" });

// Replica B, sin conexion y a la vez
reservas.set("r2", { plaza: 7, usuario: "luis" });

// Tras fusionar: ambas reservas existen, ambas replicas coinciden,
// y la plaza 7 esta asignada dos veces. No hubo conflicto detectable:
// las claves eran distintas y nadie escribio sobre lo que otro escribio.
