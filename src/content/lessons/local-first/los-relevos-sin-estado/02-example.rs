// Configurar relevos propios es la unica decision de infraestructura que queda
use iroh::{Endpoint, RelayMode, RelayMap, RelayUrl};

let relevos = RelayMap::from_iter([
    RelayUrl::from(url_europa),
    RelayUrl::from(url_america),
]);

let endpoint = Endpoint::builder()
    .relay_mode(RelayMode::Custom(relevos))
    .bind()
    .await?;
