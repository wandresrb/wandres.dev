// concepto: rust-ejecutor-y-await
pub mod sim;

use sim::{Descarga, Fallo, Red};
use std::future::{Future, poll_fn};
use std::pin::Pin;
use std::task::Poll;

pub async fn en_orden(red: &Red, rutas: &[&str]) -> Vec<Result<usize, Fallo>> {
    let mut resultados = Vec::new();
    for ruta in rutas {
        resultados.push(red.descargar(ruta).await);
    }
    resultados
}

pub async fn todas_a_la_vez(red: &Red, rutas: &[&str]) -> Vec<Result<usize, Fallo>> {
    let descargas: Vec<_> = rutas.iter().map(|ruta| red.descargar(ruta)).collect();
    let mut resultados = Vec::new();
    for descarga in descargas {
        resultados.push(descarga.await);
    }
    resultados
}

pub async fn con_limite(red: &Red, rutas: &[&str], limite: usize) -> Vec<Result<usize, Fallo>> {
    let limite = limite.max(1);
    let mut resultados: Vec<Option<Result<usize, Fallo>>> = vec![None; rutas.len()];
    let mut en_vuelo: Vec<(usize, Descarga<'_>)> = Vec::new();
    let mut siguiente = 0;
    poll_fn(|cx| {
        loop {
            while en_vuelo.len() < limite && siguiente < rutas.len() {
                en_vuelo.push((siguiente, red.descargar(rutas[siguiente])));
                siguiente += 1;
            }
            let antes = en_vuelo.len();
            en_vuelo.retain_mut(|(i, descarga)| match Pin::new(descarga).poll(cx) {
                Poll::Ready(resultado) => {
                    resultados[*i] = Some(resultado);
                    false
                }
                Poll::Pending => true,
            });
            if en_vuelo.is_empty() && siguiente == rutas.len() {
                return Poll::Ready(());
            }
            if en_vuelo.len() == antes {
                return Poll::Pending;
            }
        }
    })
    .await;
    resultados.into_iter().map(Option::unwrap).collect()
}
