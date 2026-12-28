import { EditionRow } from "@/components/ssk-ai/news-desk";
import { getMonthKey, getWeeklyIssues } from "@/lib/ssk-ai";

/** The four weekly editions behind a monthly review. */
export function MonthWeeks({ id, month, name }: { id: string; month: string; name: string }) {
  const weeklies = getWeeklyIssues()
    .filter((issue) => getMonthKey(issue) === month)
    .sort((a, b) => a.edition.number - b.edition.number);

  return (
    <section className="hub-end__weeks" aria-labelledby={id}>
      <p className="hub-kicker">The full record</p>
      <h2 id={id} className="hub-end__heading">
        Explore {name} week by week
      </h2>
      <ul className="hub-rows list-reset">
        {weeklies.map((issue, index) => (
          <EditionRow key={issue.slug} issue={issue} week={index + 1} />
        ))}
      </ul>
    </section>
  );
}
