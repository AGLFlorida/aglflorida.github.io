const ROWS = [
  {
    area: 'Codebases',
    today: "The context lives in people's heads",
    after: "It's written where AI can read it",
  },
  {
    area: 'Infrastructure',
    today: 'A few people can deploy safely',
    after: 'Environments are code, and infrastructure becomes AI context',
  },
  {
    area: 'Teams',
    today: 'Work waits on handoffs and reviews',
    after: 'Review and QA are planned for faster output',
  },
];

/** Before and after for each area named in the headline */
export function RestructureRows() {
  return (
    <ul>
      {ROWS.map((row) => (
        <li key={row.area} className="panel grid gap-3 pb-6 md:grid-cols-[14rem_1fr_1fr] md:gap-8">
          <h3 className="font-heading text-h3 font-semibold">{row.area}</h3>
          <p className="text-gray-600">
            <span className="block text-sm font-semibold">Today</span>
            {row.today}
          </p>
          <p className="text-h3">
            <span className="block text-sm font-semibold text-brand">After</span>
            {row.after}
          </p>
        </li>
      ))}
    </ul>
  );
}
