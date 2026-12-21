import { produceWithPatches, enablePatches } from "immer";
enablePatches();

const base = { count: 0 };
const [next, parches, inversos] = produceWithPatches(base, (d) => {
  d.count += 1;
});
// parches:  [ { op: "replace", path: [ "count" ], value: 1 } ]
// inversos: [ { op: "replace", path: [ "count" ], value: 0 } ]
