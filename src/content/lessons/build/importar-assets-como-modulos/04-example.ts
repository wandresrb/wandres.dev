// Imagen: la URL ya procesada
import heroUrl from "./hero.avif";

// JSON: objeto parseado mas named exports tree-shakeables
import config, { version } from "./config.json";

// CSS con efecto de lado: inyecta el estilo, sin valor util
import "./reset.css";

// CSS Module: mapa de clases locales con hash
import styles from "./card.module.css";
element.className = styles.card;
