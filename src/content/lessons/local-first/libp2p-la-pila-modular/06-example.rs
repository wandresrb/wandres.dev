// En rust cada eje es un campo del tipo, y el compilador te obliga a decidir
#[derive(NetworkBehaviour)]
struct MiPila {
    identify: identify::Behaviour,
    kademlia: kad::Behaviour<kad::store::MemoryStore>,
    relay_cliente: relay::client::Behaviour,
    dcutr: dcutr::Behaviour,
}
