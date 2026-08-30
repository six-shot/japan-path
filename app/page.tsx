import { nextActions, rankScholarships } from "@/lib/calendar";
import { scholarships } from "@/lib/content";
import { BoardExtras } from "@/components/BoardExtras";
import Link from "next/link";

export default function Page() {
  const ranked = rankScholarships(scholarships);
  const actions = nextActions(scholarships);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-ink px-6 py-7 text-washi">
        <p className="stamp text-persimmon">Your funded path</p>
        <h2 className="mt-2 font-serif text-3xl leading-tight">Embassy MEXT 2027 is closed. Write professors and open Honjo now.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-washi/80">
          Scholarships, robotics labs, official inboxes, and a log of every letter you send — in one place.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/hunt" className="rounded-full bg-persimmon px-4 py-2 text-sm text-white">
            Hunt official pages
          </Link>
          <Link href="/letters" className="rounded-full border border-white/30 px-4 py-2 text-sm">
            Write a professor
          </Link>
        </div>
      </section>

      <section>
        <h3 className="font-serif text-xl">Do next</h3>
        <ol className="mt-3 space-y-2">
          {actions.map((action) => (
            <li key={action} className="rounded-xl bg-paper px-4 py-3 shadow-sm">
              {action}
            </li>
          ))}
        </ol>
      </section>

      <BoardExtras />

      <section>
        <div className="flex items-end justify-between">
          <h3 className="font-serif text-xl">Registration windows</h3>
          <Link href="/scholarships" className="text-sm text-pine underline">
            All awards
          </Link>
        </div>
        <div className="mt-3 grid gap-3">
          {ranked.slice(0, 6).map((row) => (
            <article key={row.id} className={`urgency-${row.urgency} rounded-xl bg-paper px-4 py-4 shadow-sm`}>
              <p className="stamp text-stamp">
                {row.urgency} · {row.kind}
              </p>
              <h4 className="mt-1 font-serif text-lg">{row.name}</h4>
              <p className="mt-1 text-sm text-ink/70">{row.deadline_note}</p>
              <p className="mt-2 text-sm">
                Deadline {row.deadline || "—"}
                {row.dueIn !== null ? ` · ${row.dueIn} days` : ""}
                {row.contact_email ? ` · ${row.contact_email}` : ""}
              </p>
              <a className="mt-2 inline-block text-sm text-pine underline" href={row.url} target="_blank" rel="noreferrer">
                Official page
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
