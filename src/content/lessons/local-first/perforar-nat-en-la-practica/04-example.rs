// Los dos comportamientos que hacen falta viven juntos y no se pueden separar
#[derive(NetworkBehaviour)]
struct Conectividad {
    identify: identify::Behaviour,   // aprender que direcciones tengo
    autonat: autonat::Behaviour,     // averiguar si soy marcable
    relay: relay::client::Behaviour, // reservar plaza en un relevo
    dcutr: dcutr::Behaviour,         // promocionar a conexion directa
}
