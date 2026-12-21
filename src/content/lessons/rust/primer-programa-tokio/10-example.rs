use tokio::time::{sleep, Duration};

#[tokio::main]
async fn main() {
    let mut handles = Vec::new();
    for i in 0..3 {
        let h = tokio::spawn(async move {
            sleep(Duration::from_millis(100)).await;
            i * 10
        });
        handles.push(h);
    }
    for h in handles {
        let valor = h.await.unwrap(); // JoinHandle produce un Result
        println!("tarea produjo {valor}");
    }
}
