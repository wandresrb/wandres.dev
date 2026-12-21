const r = await env.DB.withSession().prepare("SELECT 1").run();
console.log(r.meta.served_by_region, r.meta.served_by_primary);
