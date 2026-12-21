#![warn(missing_docs)]                 // avisa de cada item publico sin documentar
#![doc(html_logo_url = "https://.../logo.svg")]

/// Detalle interno que la API expone por fuerza mayor, no para usarse.
#[doc(hidden)]
pub struct DetalleInterno;

/// Solo disponible con la feature `async`.
#[cfg(feature = "async")]
#[doc(cfg(feature = "async"))]        // muestra en la doc que exige esa feature
pub async fn parse_stream() { /* ... */ }
