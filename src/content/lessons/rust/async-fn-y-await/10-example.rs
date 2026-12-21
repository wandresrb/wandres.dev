let trabajo = async move {
    let x = paso_uno().await;
    paso_dos(x).await
};
// trabajo: impl Future; sigue inerte hasta que alguien lo avance
