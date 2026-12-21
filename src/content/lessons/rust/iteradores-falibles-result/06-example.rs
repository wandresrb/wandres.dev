let todos: Option<Vec<i32>> = ["1", "2"].iter().map(|s| s.parse().ok()).collect();
assert_eq!(todos, Some(vec![1, 2]));

let falla: Option<Vec<i32>> = ["1", "x"].iter().map(|s| s.parse::<i32>().ok()).collect();
assert_eq!(falla, None);
