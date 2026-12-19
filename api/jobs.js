const boards = {
  ashby: [
    "sophos",
    "supabase",
    "certa",
    "SigNoz",
    "railway",
    "cerebras",
    "atlan",
    "sprinto",
  ],
  greenhouse: [
    "canonical",
    "twilio",
    "gitlab",
    "databricks",
    "elastic",
    "grafanalabs",
    "coinbase",
    "digitalocean",
  ],
};
export async function discover() {
  const sources = Object.entries(boards).flatMap(([ats, names]) =>
    names.map(async (company) => {
      const ash = ats === "ashby";
      const res = await fetch(
        ash
          ? "https://api.ashbyhq.com/posting-api/job-board/" + company
          : "https://boards-api.greenhouse.io/v1/boards/" + company + "/jobs",
        { signal: AbortSignal.timeout(6500) },
      );
      if (!res.ok) throw Error("Board unavailable");
      const { jobs } = await res.json();
      return jobs.flatMap((j) => {
        const loc = ash ? j.location : j.location.name;
        if (
          j.isListed === false ||
          !(
            /india|worldwide|global|bengaluru|bangalore/i.test(loc) &&
            (j.isRemote || /remote|home based/i.test(loc))
          )
        )
          return [];
        if (
          !/software|backend|full.stack|python|platform|cloud|applied ai|forward deployed|ai engineer/i.test(
            j.title,
          ) ||
          /senior|staff|director|principal|lead|manager|intern\b/i.test(j.title)
        )
          return [];
        return [
          {
            company: j.company_name || company,
            title: j.title,
            url: j.jobUrl || j.absolute_url,
            location: loc,
            note: "Check regional eligibility and seniority.",
            description: (j.descriptionPlain || "").slice(0, 9000),
            posted: j.publishedAt || j.first_published,
          },
        ];
      });
    }),
  );
  const results = await Promise.allSettled(sources);
  const ok = results.filter((r) => r.status === "fulfilled");
  return { sources: ok.length, jobs: ok.flatMap((r) => r.value).slice(0, 180) };
}
export default async function handler(req, res) {
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=1800, stale-while-revalidate=120",
  );
  res.status(200).json(await discover());
}
