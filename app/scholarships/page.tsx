import { rankScholarships } from "@/lib/calendar";
import { scholarships } from "@/lib/content";

export default function ScholarshipsPage() {
  const ranked = rankScholarships(scholarships);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Funded routes</h2>
      <p className="max-w-2xl text-sm text-ink/70">
        Confirm every date on the official page. Windows move. Embassy 2027 is closed; university recommendation and Honjo are live.
      </p>
      {ranked.map((row) => (
        <article key={row.id} className={`urgency-${row.urgency} rounded-xl bg-paper px-5 py-5 shadow-sm`}>
          <p className="stamp text-stamp">{row.urgency} · {row.kind}</p>
          <h3 className="mt-1 font-serif text-xl">{row.name}</h3>
          <p className="mt-2 text-sm">{row.deadline_note}</p>
          <p className="mt-2 text-sm text-ink/80">{row.covers}</p>
          <p className="mt-1 text-sm text-ink/80">{row.who}</p>
          <p className="mt-2 text-sm">
            Opens {row.opens || "—"} · Due {row.deadline || "—"}
            {row.dueIn !== null ? ` (${row.dueIn} days)` : ""}
          </p>
          {row.contact_email ? <p className="mt-1 text-sm">{row.contact_email}</p> : null}
          <p className="mt-2 text-sm text-ink/70">{row.notes}</p>
          <a className="mt-3 inline-block text-sm text-pine underline" href={row.url} target="_blank" rel="noreferrer">
            Official page
          </a>
        </article>
      ))}
    </div>
  );
}
