// Desde middleware
import { createMiddleware } from "@solidjs/start/middleware";
import { getCookie } from "vinxi/http";

export default createMiddleware({
  onRequest: (event) => {
    const tema = getCookie(event.nativeEvent, "tema"); // ya tienes el evento
    event.locals.tema = tema ?? "claro";
  },
});
