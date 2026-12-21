let original = String::from("dato");
let copia = original;        // value moved here
println!("{original}");      // value borrowed here after move  -> E0382
