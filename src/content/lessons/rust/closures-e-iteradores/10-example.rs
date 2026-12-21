let datos = ["1", "dos", "3", "x", "5"];

// filter_map: transforma y descarta en un solo paso.
let suma: i32 = datos.iter().filter_map(|s| s.parse::<i32>().ok()).sum();
// suma == 9  (1 + 3 + 5; "dos" y "x" se descartan)

// fold: acumula con un estado y un closure de dos argumentos.
let concat = ["a", "b", "c"].iter().fold(String::new(), |mut acc, s| {
    acc.push_str(s);
    acc
});
// concat == "abc"

// any / all / position: consultas que cortan en cuanto pueden.
let hay_par = [1, 3, 4, 7].iter().any(|&n| n % 2 == 0);   // true
