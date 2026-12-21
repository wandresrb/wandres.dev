// El spread ni siquiera respeta el default ante undefined:
const conFoto = { tamano: "md", ...{ tamano: undefined } };
conFoto.tamano; // undefined, NO "md": el default quedó pisado
