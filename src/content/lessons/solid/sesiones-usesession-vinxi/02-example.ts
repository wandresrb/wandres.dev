// src/lib/sesion.ts
import { useSession } from "vinxi/http";

export type DatosSesion = {
  userId?: string;
};

export async function usarSesion() {
  "use server";
  return useSession<DatosSesion>({
    password: process.env.SESSION_SECRET as string,
    name: "sesion",
    cookie: {
      httpOnly: true,      // invisible para el JavaScript del cliente
      secure: true,        // solo viaja por HTTPS
      sameSite: "lax",     // mitiga CSRF
      maxAge: 60 * 60 * 24 * 7, // una semana en segundos
    },
  });
}
