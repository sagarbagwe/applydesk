export function key(url) {
  const u = new URL(url);
  if (u.protocol !== "https:" || u.username || u.password)
    throw Error("Use a secure HTTPS job link.");
  for (const k of [...u.searchParams.keys()])
    if (/^(utm_|source$|ref$|gh_src)/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  return u.href.replace(/\/(apply|application)\/?$|\/$/, "");
}
export function merge(rows, added) {
  const known = new Set(rows.map((r) => key(r.url)));
  const fresh = [];
  for (const r of added) {
    try {
      const id = key(r.url);
      if (!known.has(id) && r.title?.trim() && r.company?.trim()) {
        fresh.push(r);
        known.add(id);
      }
    } catch {}
  }
  return fresh.concat(rows);
}
export function terms(s) {
  return [
    ...new Set(
      (s.toLowerCase().match(/[a-z][a-z0-9+#]{1,}/g) || []).filter(
        (w) =>
          !"and the with this that from for your our you work working will years are good using has new who role their what experience team skills have engineer engineering software developer looking join build remote india worldwide position ability strong knowledge job all can about other company such into how which more including must description responsibilities requirements building based time within"
            .split(" ")
            .includes(w),
      ),
    ),
  ];
}
export function match(resume, job) {
  const known = new Set(terms(resume)),
    tags = terms(job.title + " " + (job.description || ""));
  const hits = tags.filter((t) => known.has(t));
  return {
    hits,
    score: tags.length ? Math.round((100 * hits.length) / tags.length) : 0,
    missing: tags.filter((t) => !known.has(t)),
  };
}
export function evidence(resume, job) {
  const wanted = new Set(terms(job.title + " " + (job.description || "")));
  return resume
    .split(/\n|(?<=\.) /)
    .filter((s) => s.length > 32 && !/@|https?:|\d{8}/.test(s))
    .map((s) => [terms(s).filter((w) => wanted.has(w)).length, s])
    .filter((x) => x[0])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 4)
    .map((x) => x[1]);
}
