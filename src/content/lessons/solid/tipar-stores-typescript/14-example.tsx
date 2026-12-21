// sesion: Sesion | null -> hay que estrechar antes de leer su token
if (estado.sesion) {
  estado.sesion.token; // aquí TS lo estrecha a Sesion
}
