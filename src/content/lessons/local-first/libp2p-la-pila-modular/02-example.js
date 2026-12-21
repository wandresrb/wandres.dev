// La pila se declara eje a eje: cada campo es una lista de candidatos
import { createLibp2p } from "libp2p";
import { tcp } from "@libp2p/tcp";
import { webSockets } from "@libp2p/websockets";
import { noise } from "@chainsafe/libp2p-noise";
import { yamux } from "@chainsafe/libp2p-yamux";
import { identify } from "@libp2p/identify";

const nodo = await createLibp2p({
  transports: [tcp(), webSockets()],   // el marcado elige uno segun el par
  connectionEncrypters: [noise()],     // Noise o TLS 1.3, nunca nada
  streamMuxers: [yamux()],             // Yamux o mplex, negociado
  services: { identify: identify() },
});
