interface Perfil {
  nombre: string;
  bio?: string;                              // puede no existir
  redes: Partial<Record<"x" | "gh", string>>; // claves conocidas, todas opcionales
}

const [perfil, setPerfil] = createStore<Perfil>({
  nombre: "Ada",
  redes: {},
});

setPerfil("bio", "investigadora"); // asigna la hoja opcional
setPerfil("redes", "gh", "ada");    // clave parcial conocida
