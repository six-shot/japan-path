import { programs } from "@/lib/content";

export default function SchoolsPage() {
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Robotics graduate schools</h2>
      <p className="max-w-2xl text-sm text-ink/70">
        Write the professor first, then the office. Open the faculty page, then use Hunt or Emails to pull a public address.
      </p>
      {programs.map((program) => (
        <article key={program.id} className="rounded-xl bg-paper px-5 py-5 shadow-sm">
          <h3 className="font-serif text-xl">{program.university}</h3>
          <p className="text-sm text-ink/70">{program.school}</p>
          <p className="mt-2 text-sm">{program.focus}</p>
          {program.admissions_email ? <p className="mt-2 text-sm">Admissions: {program.admissions_email}</p> : null}
          {program.intl_email ? <p className="text-sm">International: {program.intl_email}</p> : null}
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            {program.admissions_url ? (
              <a className="text-pine underline" href={program.admissions_url} target="_blank" rel="noreferrer">
                Admissions
              </a>
            ) : null}
            {program.faculty_url ? (
              <a className="text-pine underline" href={program.faculty_url} target="_blank" rel="noreferrer">
                Faculty
              </a>
            ) : null}
            {program.contact_form ? (
              <a className="text-pine underline" href={program.contact_form} target="_blank" rel="noreferrer">
                Contact form
              </a>
            ) : null}
          </div>
          {program.labs?.map((lab) => (
            <p key={lab.url} className="mt-2 text-sm">
              Lab:{" "}
              <a className="text-pine underline" href={lab.url} target="_blank" rel="noreferrer">
                {lab.name}
              </a>
              {lab.note ? ` — ${lab.note}` : ""}
            </p>
          ))}
          {program.notes ? <p className="mt-2 text-sm text-ink/70">{program.notes}</p> : null}
        </article>
      ))}
    </div>
  );
}
