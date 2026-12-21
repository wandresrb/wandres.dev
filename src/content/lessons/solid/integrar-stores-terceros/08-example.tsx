import { from } from "solid-js";
import { BehaviorSubject } from "rxjs";

const sujeto = new BehaviorSubject({ tema: "oscuro" });
const ajustes = from(sujeto); // Accessor con el valor actual desde el primer instante
