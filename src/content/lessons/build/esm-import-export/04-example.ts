import crear, { PI, sumar } from "./mates.ts";  // default + named
import * as mates from "./mates.ts";            // namespace (objeto sellado)
import { sumar as add } from "./mates.ts";      // renombrar en destino
import "./efectos.ts";                           // solo por su efecto lateral
