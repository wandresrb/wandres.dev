// utils/index.ts  —  barril peligroso
export { formatear } from "./formato";     // inofensivo, isomorfo
export { db } from "../server/db";          // arrastra el cliente de base de datos
// importar solo { formatear } desde el barril puede alcanzar db igualmente
