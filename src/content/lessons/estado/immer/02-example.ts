import { produce } from "immer";

const base = { user: { name: "Ada", roles: ["admin"] }, count: 0 };

const next = produce(base, (draft) => {
  draft.user.name = "Grace";     // parece mutacion directa...
  draft.user.roles.push("dev");  // ...incluso sobre arrays anidados
  draft.count += 1;
});

base.user.name;    // "Ada"   -> el original INTACTO
next.user.name;    // "Grace"
next === base;     // false
