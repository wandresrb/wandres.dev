import { unwrap } from "solid-js/store";

const plano = unwrap(estado);   // objeto crudo, sin proxies ni reactividad
JSON.stringify(unwrap(estado)); // seguro para volcar el estado tal cual
