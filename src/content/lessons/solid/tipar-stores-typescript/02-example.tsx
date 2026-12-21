import { createStore } from "solid-js/store";

interface Estado {
  usuario: { nombre: string; edad: number };
  tags: string[];
  sesion: Sesion | null;
}

const [estado, setEstado] = createStore<Estado>({
  usuario: { nombre: "Ada", edad: 36 },
  tags: [],
  sesion: null,
});
