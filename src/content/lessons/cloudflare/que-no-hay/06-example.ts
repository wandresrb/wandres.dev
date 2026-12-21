import { connect } from "cloudflare:sockets";

const socket = connect({ hostname: "db.ejemplo.com", port: 5432 });
// TCP saliente supervisado por la plataforma, no un socket crudo arbitrario
