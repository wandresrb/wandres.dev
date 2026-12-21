// astro.config.mjs — caducidad por defecto e id cookie acotada
session: {
  driver: sessionDrivers.redis({ url: process.env.REDIS_URL }),
  ttl: 60 * 30,                                   // 30 min de inactividad
  cookie: { name: 'sid', sameSite: 'lax', secure: true, httpOnly: true },
}
